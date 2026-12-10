// Convert a Spring project's Antora (AsciiDoc) reference documentation to VitePress Markdown.
//
// Spring projects build these pages with Antora and a few Spring-specific extensions
// (include-code, configprops, javadoc:, configprop:, tabs). This converter reproduces what
// those produce, closely enough for a static Markdown site. Used by scripts/spring-boot-docs
// and scripts/spring-data-jpa-docs.
import fs from 'node:fs';
import path from 'node:path';
import Asciidoctor from '@asciidoctor/core';
import * as yaml from 'js-yaml';

const asciidoctor = Asciidoctor();

// Inline nodes are converted by the converter registered for the backend; it hands them
// to the Writer that is converting the current page.
let activeWriter = null;
asciidoctor.ConverterFactory.register({
  convert(node, transform) {
    return activeWriter.inlineNode(transform ?? node.getNodeName(), node);
  },
}, ['springmd']);

// ---------------------------------------------------------------------------
// Inline protection: inline converters return Markdown syntax wrapped in tokens,
// so that escaping applied to plain text later does not touch it.
// ---------------------------------------------------------------------------
const OPEN = '';
const CLOSE = '';

class Protector {
  constructor() { this.store = []; }
  protect(s) { this.store.push(s); return `${OPEN}${this.store.length - 1}${CLOSE}`; }
  restore(s) {
    const re = new RegExp(`${OPEN}(\\d+)${CLOSE}`, 'g');
    for (let i = 0; i < 10 && s.includes(OPEN); i++) s = s.replace(re, (_, n) => this.store[Number(n)]);
    return s;
  }
}

const NAMED = { quot: '"', apos: "'", nbsp: ' ' };
function decodeEntities(s, all = false) {
  return s.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1));
      if (!all && (code === 60 || code === 62 || code === 38)) return m;
      return String.fromCodePoint(code);
    }
    if (all && e === 'lt') return '<';
    if (all && e === 'gt') return '>';
    if (all && e === 'amp') return '&';
    return NAMED[e] ?? m;
  });
}

// Escape Markdown-significant characters in plain text (tokens are left alone).
function escapeText(s) {
  return s
    .replace(/\\/g, '\\\\')
    .replace(/\*/g, '\\*')
    .replace(/(^|[^\w\\])_|_(?=[^\w]|$)/g, (m) => m.replace('_', '\\_'))
    .replace(/`/g, '\\`')
    .replace(/\]\(/g, '\\](')
    .replace(/~~/g, '\\~\\~')
    .replace(/\{\{/g, '&#123;&#123;')
    .replace(/\}\}/g, '&#125;&#125;')
    .split('\n')
    .map(line => line.replace(/^(\s*)([#>+-]|\d+\.)(\s|$)/, '$1\\$2$3'))
    .join('\n');
}

function codeSpan(text) {
  const runs = text.match(/`+/g) ?? [];
  const fence = '`'.repeat(Math.max(0, ...runs.map(r => r.length)) + 1);
  const pad = text.startsWith('`') || text.endsWith('`') ? ' ' : '';
  // Vue would read {{ }} even inside code when the page is compiled; VitePress marks inline
  // code v-pre, so it is safe to keep as is.
  return `${fence}${pad}${text}${pad}${fence}`;
}

function fenced(lang, code, label) {
  const runs = code.match(/^`{3,}/gm) ?? [];
  const fence = '`'.repeat(Math.max(3, ...runs.map(r => r.length + 1)));
  return `${fence}${lang ?? ''}${label ? ` [${label}]` : ''}\n${code.replace(/\s+$/, '')}\n${fence}`;
}

function container(type, title, inner) {
  const runs = inner.match(/^:{3,}/gm) ?? [];
  const fence = ':'.repeat(Math.max(3, ...runs.map(r => r.length + 1)));
  return `${fence} ${type}${title ? ` ${title}` : ''}\n${inner.trim()}\n${fence}`;
}

function indent(text, n) {
  const pad = ' '.repeat(n);
  return text.split('\n').map((l, i) => (i === 0 || !l ? l : pad + l)).join('\n');
}

function unindent(lines) {
  const ind = Math.min(...lines.filter(l => l.trim()).map(l => l.match(/^\s*/)[0].length));
  return Number.isFinite(ind) ? lines.map(l => l.slice(ind)) : lines;
}

// Select tagged regions the way AsciiDoc include tag=/tags= does.
function filterTags(text, spec) {
  const lines = text.split(/\r?\n/);
  const isMarker = l => /\b(tag|end)::[^\[\s]+\[\]/.test(l);
  if (!spec) return lines.filter(l => !isMarker(l));
  const wanted = spec.split(/[;,]/).map(s => s.trim()).filter(Boolean);
  const all = wanted.includes('**');
  const anyTag = wanted.includes('*');
  const out = [];
  const open = [];
  for (const l of lines) {
    const m = l.match(/\b(tag|end)::([^\[\s]+)\[\]/);
    if (m) {
      if (m[1] === 'tag') open.push(m[2]);
      else open.splice(open.lastIndexOf(m[2]), 1);
      continue;
    }
    if (all || (anyTag && open.length) || open.some(t => wanted.includes(t))) out.push(l);
  }
  return out;
}

// Spring's configprops blocks show YAML together with the equivalent properties.
function yamlToProperties(source) {
  const docs = yaml.loadAll(source);
  const sections = docs.map((doc) => {
    const out = [];
    const walk = (value, key) => {
      if (Array.isArray(value)) {
        if (value.every(v => v === null || typeof v !== 'object')) {
          value.forEach((v, i) => walk(v, `${key}[${i}]`));
        } else value.forEach((v, i) => walk(v, `${key}[${i}]`));
      } else if (value && typeof value === 'object') {
        for (const [k, v] of Object.entries(value)) {
          const part = k.startsWith('[') ? k : k;
          walk(v, key ? (part.startsWith('[') ? `${key}${part}` : `${key}.${part}`) : part);
        }
      } else {
        const text = value === null || value === undefined ? '' : String(value);
        out.push(`${key}=${text.replace(/\n$/, '').split('\n').join('\\n\\\n  ')}`);
      }
    };
    walk(doc, '');
    return out.join('\n');
  });
  return sections.join('\n#---\n');
}

// ---------------------------------------------------------------------------
// The converter
// ---------------------------------------------------------------------------
//
// Options:
//   name             the Antora component name (antora.yml)
//   antoraDir        the component's Antora directory (holds antora.yml, nav.adoc and modules/)
//   attributes       AsciiDoc attributes, already resolved
//   urlBase          where the pages are served on this site, e.g. /spring/spring-boot
//   externalBase     the published version of the same documentation on docs.spring.io
//   projectName      used in the note on pages whose content is generated by the project's build
//   externalModules  Antora modules published separately (linked to, not converted)
//   skipPages        ['module:rel', ...] pages not to convert
//   components       other Antora components that pages include from or link to:
//                    { name: { antoraDir, url, fallback } }; with fallback, an xref to a page
//                    that does not exist here links to that component's page instead
//   exampleFile      (resource) => file, for example$ resources kept outside the Antora directory
//   imageUrl         (target) => URL of an image of the images/ directory on this site; the images
//                    used are collected in `images` so the caller can copy them
//   includeCode      { java, kotlin, xml, basePackage, packageOf } for the include-code macro of
//                    Spring projects. The example's package is basePackage plus packageOf(id, page),
//                    by default the id of the enclosing section (Spring Boot: dots are package
//                    separators, dashes are dropped). xml looks up <Name>.xml examples.
//   javadocDefault   (type) => base URL of the javadoc of a type without a javadoc-location
export class AntoraDocs {
  constructor({
    name = null, antoraDir, attributes, urlBase, externalBase, projectName = 'the project',
    externalModules = [], skipPages = [], components = {}, exampleFile = null,
    includeCode = null, javadocDefault = null, translator = null, imageUrl = null,
  }) {
    this.name = name;
    this.antora = antoraDir;
    this.attributes = attributes;
    this.urlBase = urlBase;
    this.externalBase = externalBase;
    this.projectName = projectName;
    this.externalModules = new Set(externalModules);
    this.skipPages = new Set(skipPages);
    this.components = components;
    this.exampleFile = exampleFile;
    this.codeRoots = includeCode;
    this.javadocDefault = javadocDefault;
    this.translator = translator;
    this.imageUrl = imageUrl;
    this.images = new Set();
    this.pages = this.listPages();
    this.pageSet = new Set(this.pages.map(p => this.pageKey(p.module, p.rel)));
    this.titles = this.collectTitles();
    this.warnings = [];
  }

  listPages() {
    const pages = [];
    const modules = path.join(this.antora, 'modules');
    for (const module of fs.readdirSync(modules)) {
      const dir = path.join(modules, module, 'pages');
      if (!fs.existsSync(dir)) continue;
      const walk = (d, rel) => {
        for (const e of fs.readdirSync(d, { withFileTypes: true })) {
          if (e.isDirectory()) walk(path.join(d, e.name), `${rel}${e.name}/`);
          else if (e.name.endsWith('.adoc')) pages.push({ module, rel: rel + e.name, file: path.join(d, e.name) });
        }
      };
      walk(dir, '');
    }
    return pages.filter(p => !this.skipPages.has(this.pageKey(p.module, p.rel)));
  }

  pageKey(module, rel) { return `${module}:${rel}`; }

  // Site path of a page, e.g. reference/features/logging (no extension, '' for index).
  sitePath(module, rel) {
    const p = (module === 'ROOT' ? '' : `${module}/`) + rel.replace(/\.adoc$/, '');
    return p.replace(/(^|\/)index$/, '$1');
  }

  pageUrl(module, rel, fragment) {
    if (this.externalModules.has(module)) {
      const p = rel.replace(/\.adoc$/, '.html');
      return `${this.externalBase}/${module}/${p}${fragment ? `#${fragment}` : ''}`;
    }
    const p = this.sitePath(module, rel);
    return `${this.urlBase}/${p}${p === '' || p.endsWith('/') ? '' : ''}${fragment ? `#${fragment}` : ''}`;
  }

  outFile(module, rel) {
    return (module === 'ROOT' ? '' : `${module}/`) + rel.replace(/\.adoc$/, '.md');
  }

  // Raw (AsciiDoc) titles of a page and its sections ('' is the page title).
  static titlesIn(src) {
    const titles = new Map();
    const doc = src.match(/^= (.+)$/m);
    if (doc) titles.set('', doc[1].trim());
    for (const m of src.matchAll(/^\[\[([^\],]+)(?:,[^\]]*)?\]\]\s*\n(?:\[[^\]]*\]\s*\n)*(={1,6}) (.+)$/gm))
      titles.set(m[1], m[3].trim());
    // Block titles: [[id]] followed by .Title
    for (const m of src.matchAll(/^\[\[([^\],]+)(?:,[^\]]*)?\]\]\s*\n\.([^.\s].*)$/gm))
      if (!titles.has(m[1])) titles.set(m[1], m[2].trim());
    return titles;
  }

  // Titles of the pages converted here, used as xref text: 'module:rel' and 'module:rel#id'.
  // A page that only includes another one (Spring Data pages include Spring Data Commons pages)
  // takes its titles from what it includes.
  collectTitles() {
    const titles = new Map();
    for (const p of this.pages) {
      const key = this.pageKey(p.module, p.rel);
      for (const [id, title] of this.titlesWithIncludes(p.file, p.module))
        if (!titles.has(id ? `${key}#${id}` : key)) titles.set(id ? `${key}#${id}` : key, title);
    }
    return titles;
  }

  titlesWithIncludes(file, module, depth = 0) {
    const src = fs.readFileSync(file, 'utf-8');
    const titles = AntoraDocs.titlesIn(src);
    if (depth > 3) return titles;
    for (const m of src.matchAll(/^include::([^\[]+)\[/gm)) {
      const target = m[1].replace(/\{([\w-]+)\}/g, (all, a) => this.attributes[a] ?? all);
      const included = /^[a-zA-Z0-9_-]*:?[a-z]+\$/.test(target) || /@|::|^[a-zA-Z0-9_-]+:[^/]/.test(target)
        ? this.resourceFile(this.resolveId(target, module, 'page'))
        : path.resolve(path.dirname(file), target);
      if (!included || !included.endsWith('.adoc') || !fs.existsSync(included)) continue;
      for (const [id, title] of this.titlesWithIncludes(included, module, depth + 1))
        if (!titles.has(id)) titles.set(id, title);
    }
    return titles;
  }

  // Title of a page of another component, or of a section of it.
  foreignTitle(file, fragment) {
    this.foreignTitles ??= new Map();
    if (!this.foreignTitles.has(file))
      this.foreignTitles.set(file, fs.existsSync(file) ? AntoraDocs.titlesIn(fs.readFileSync(file, 'utf-8')) : new Map());
    const titles = this.foreignTitles.get(file);
    return (fragment && titles.get(fragment)) ?? titles.get('');
  }

  // Parse an Antora resource id: [version@][component:][module:][family$]path
  // component is null for this component.
  resolveId(id, module, family = 'page') {
    const m = id.match(/^(?:([^@$:]+)@)?(?:([a-zA-Z0-9_.-]*):(?=[a-zA-Z0-9_.-]*:))?(?:([a-zA-Z0-9_.-]*):)?(?:([a-z]+)\$)?(.*)$/);
    const component = m[2] && m[2] !== this.name ? m[2] : null;
    return { component, module: m[3] || (component ? 'ROOT' : module), family: m[4] ?? family, path: m[5] };
  }

  resourceFile({ component = null, module, family, path: p }) {
    const antora = component ? this.components[component]?.antoraDir : this.antora;
    if (!antora) return null;
    if (!component && family === 'example' && this.exampleFile) {
      const file = this.exampleFile({ module, path: p });
      if (file) return file;
    }
    const dir = { page: 'pages', partial: 'partials', example: 'examples', image: 'images', attachment: 'attachments' }[family];
    return path.join(antora, 'modules', module, dir, p);
  }

  // URL of a page of another component, as published.
  componentUrl(component, { module, path: p }, fragment) {
    const base = this.components[component].url;
    return `${base}/${module === 'ROOT' ? '' : `${module}/`}${p.replace(/\.adoc$/, '.html')}${fragment ? `#${fragment}` : ''}`;
  }

  // Where an xref (already parsed) leads: { url, title }.
  xrefTarget(r, fragment) {
    if (r.component) {
      if (!this.components[r.component]) {
        this.warnings.push(`xref to unknown component ${r.component}`);
        return { url: `#${fragment ?? ''}`, title: null };
      }
      return { url: this.componentUrl(r.component, r, fragment), title: this.foreignTitle(this.resourceFile({ ...r, family: 'page' }), fragment) };
    }
    if (r.family === 'attachment')
      return { url: `${this.externalBase}/${r.module === 'ROOT' ? '' : `${r.module}/`}${r.path}${fragment ? `#${fragment}` : ''}`, title: null };
    if (r.path.endsWith('.html'))
      return { url: `${this.externalBase}/${r.module}/${r.path}${fragment ? `#${fragment}` : ''}`, title: null };
    const key = this.pageKey(r.module, r.path);
    if (!this.pageSet.has(key) && !this.externalModules.has(r.module)) {
      // Pages that exist only in a component this one includes from (Spring Data Commons).
      for (const [name, c] of Object.entries(this.components)) {
        if (!c.fallback) continue;
        const file = this.resourceFile({ component: name, module: r.module, family: 'page', path: r.path });
        if (fs.existsSync(file)) return { url: this.componentUrl(name, r, fragment), title: this.foreignTitle(file, fragment) };
      }
      this.warnings.push(`xref to missing page ${r.module}:${r.path}`);
    }
    return { url: this.pageUrl(r.module, r.path, fragment), title: this.titles.get(fragment ? `${key}#${fragment}` : key) ?? this.titles.get(key) };
  }

  // Replace Antora xrefs with plain links, so Asciidoctor needs no Antora knowledge.
  rewriteXrefs(src, module, rel) {
    return src.replace(/xref:([^\s\[]*)\[([^\]]*)\]/g, (all, target, text) => {
      let [res, fragment] = target.replace(/^:+/, '').split('#');
      // Like Asciidoctor, a target without '#' and without a file extension is an id on this page;
      // like Antora, a page path with a fragment but without an extension is an .adoc page.
      if (res && fragment === undefined && !/[./:$]/.test(res)) [res, fragment] = ['', res];
      else if (res && !/\.[a-z]+$/i.test(res.split(/[/:$]/).pop())) res += '.adoc';
      // Like Antora, a page path starting with ./ is relative to the directory of this page.
      if (res?.startsWith('./')) res = path.posix.join(path.posix.dirname(rel), res);
      let url;
      let title;
      if (!res) {
        const key = this.pageKey(module, rel);
        url = this.pageUrl(module, rel, fragment);
        title = this.titles.get(fragment ? `${key}#${fragment}` : key) ?? this.titles.get(key);
      } else {
        ({ url, title } = this.xrefTarget(this.resolveId(res, module), fragment));
      }
      let label = text.split(',')[0];
      if (label.includes('=')) label = '';
      if (!label.trim()) {
        label = title ?? fragment ?? res;
        if (!label) this.warnings.push(`no title for ${target}`);
      }
      return `link:${url}[${label.replace(/\]/g, '\\]')}]`;
    });
  }

  // ---- macros --------------------------------------------------------------

  // A javadoc: target may start with the javadoc location: javadoc:https://host/api/org.example.Type[]
  static splitJavadocTarget(target) {
    const m = target.match(/^(https?:\/\/.*\/)([^/]*)$/);
    return m ? { location: m[1].replace(/\/$/, ''), target: m[2] } : { location: null, target };
  }

  javadocLink(rawTarget) {
    const { location: given, target } = AntoraDocs.splitJavadocTarget(rawTarget);
    const [typePart, member] = target.split('#');
    const segs = typePart.split('.');
    const firstUpper = segs.findIndex(s => /^[A-Z]/.test(s));
    const pkg = segs.slice(0, firstUpper < 0 ? segs.length : firstUpper);
    const type = firstUpper < 0 ? [] : segs.slice(firstUpper);
    let location = given;
    for (let i = pkg.length; i > 0 && !location; i--)
      location = this.attributes[`javadoc-location-${pkg.slice(0, i).join('-')}`] ?? null;
    if (!location) location = this.javadocDefault?.(typePart) ?? null;
    if (!location) return null;
    return `${location}/${pkg.join('/')}/${type.join('.')}.html${member ? `#${member}` : ''}`;
  }

  javadocText(rawTarget, format) {
    const { target } = AntoraDocs.splitJavadocTarget(rawTarget);
    const [typePart, member] = target.split('#');
    const segs = typePart.split('.');
    const firstUpper = segs.findIndex(s => /^[A-Z]/.test(s));
    let name = firstUpper < 0 ? typePart : segs.slice(firstUpper).join('.');
    if (format === 'full') name = typePart;
    if (format === 'annotation') name = `@${name}`;
    if (member) {
      const m = member.match(/^([^(]*)(?:\((.*)\))?/s);
      const params = m[2] === undefined ? '' : `(${m[2].split(',').filter(Boolean).map((p) => {
        const parts = p.trim().split('.');
        // keep varargs: java.lang.String... -> String...
        return p.trim().endsWith('...') ? `${parts[parts.length - 4]}...` : parts.pop();
      }).join(', ')})`;
      return `${name}.${m[1]}${params}`;
    }
    return name;
  }

  includeCode(parent, target, attrs, page) {
    let node = parent;
    while (node && !(node.getContext() === 'section' && node.getId())) node = node.getParent();
    const id = node ? node.getId() : parent.getDocument().getAttribute('page-root-id');
    const roots = this.codeRoots ?? {};
    const name = target.replace(/^\.\//, '');
    const pkg = roots.packageOf ? roots.packageOf(id, page) : id.replace(/-/g, '').replace(/\./g, '/');
    const tag = attrs.tag ?? attrs.tags;
    const base = (roots.basePackage ?? '').replace(/\./g, '/');
    const variants = [
      ['java', 'Java', roots.java && path.join(roots.java, base, pkg, `${name}.java`)],
      ['kotlin', 'Kotlin', roots.kotlin && path.join(roots.kotlin, base, pkg, `${name}.kt`)],
      ['xml', 'XML', roots.xml && path.join(roots.xml, base, pkg, `${name}.xml`)],
    ].filter(([, , f]) => f && fs.existsSync(f));
    if (!variants.length) {
      this.warnings.push(`include-code not found: ${pkg}/${name}`);
      return `<!-- include-code::${name} not found -->`;
    }
    const blocks = variants.map(([lang, label, file]) => {
      let text = fs.readFileSync(file, 'utf-8');
      text = text.replace(/^\/\*[\s\S]*?\*\/\s*/, '');
      let lines = filterTags(text, tag);
      lines = lines.filter(l => !/^\s*package\s+[\w.]+;?\s*$/.test(l))
        .filter(l => !/\/\/\s*@(fold|formatter):(on|off)\b/.test(l));
      lines = unindent(lines);
      while (lines.length && !lines[0].trim()) lines.shift();
      return fenced(lang, lines.join('\n'), variants.length > 1 ? label : null);
    });
    return variants.length > 1 ? container('code-group', null, blocks.join('\n\n')) : blocks[0];
  }

  // ---- Asciidoctor setup --------------------------------------------------

  registry(page, missing) {
    const self = this;
    const registry = asciidoctor.Extensions.create();
    registry.includeProcessor(function () {
      this.handles(() => true);
      this.process((doc, reader, target, attrs) => {
        let file;
        if (/^[a-zA-Z0-9_-]*:?[a-z]+\$/.test(target) || /^[a-zA-Z0-9_-]+:[^/]/.test(target) || /@|::/.test(target)) {
          file = self.resourceFile(self.resolveId(target, page.module, 'page'));
        } else {
          file = path.resolve(reader.getDir?.() ?? path.dirname(page.file), target);
        }
        if (!file || !fs.existsSync(file)) {
          // Generated by the project's build (property tables, dependency versions, ...).
          let text = '';
          if (!missing.noted && target.endsWith('.adoc')) {
            missing.noted = true;
            self.warnings.push(`include not found in ${page.rel}: ${target}`);
            text = `NOTE: The rest of this page is generated when ${self.projectName} builds its documentation and is not part of the source repository. See ${self.pageUrl(page.module, page.rel).replace(self.urlBase, self.externalBase)}.html[the published page] for the complete content.`;
          } else if (!target.endsWith('.adoc')) {
            text = '# (generated when building the documentation)';
          }
          reader.pushInclude(text, file, target, 1, attrs);
          return;
        }
        let text = fs.readFileSync(file, 'utf-8');
        let lines = filterTags(text, attrs.tag ?? attrs.tags);
        if (attrs.lines) {
          const keep = new Set();
          for (const r of String(attrs.lines).split(/[;,]/)) {
            const [a, b] = r.split('..').map(Number);
            for (let i = a; i <= (b === -1 ? lines.length : (b || a)); i++) keep.add(i);
          }
          lines = lines.filter((_, i) => keep.has(i + 1));
        }
        if (attrs.indent !== undefined) lines = unindent(lines).map(l => ' '.repeat(Number(attrs.indent)) + l);
        text = lines.join('\n');
        if (file.endsWith('.adoc')) text = self.rewriteXrefs(text, page.module, page.rel);
        reader.pushInclude(text, file, target, 1, attrs);
      });
    });
    registry.blockMacro('include-code', function () {
      this.process((parent, target, attrs) => this.createPassBlock(parent, self.includeCode(parent, target, attrs, page), {}));
    });
    registry.inlineMacro('javadoc', function () {
      this.process((parent, rawTarget, attrs) => {
        // Typographic replacements run before macros: undo them in the target.
        const target = decodeEntities(rawTarget, true).replace(/…​?/g, '...').replace(/​/g, '');
        const given = attrs.$positional?.[0] ?? attrs['1'] ?? attrs.text;
        const text = given && !String(given).includes('=') ? given : self.javadocText(target, attrs.format);
        const url = self.javadocLink(target);
        if (!url) return this.createInline(parent, 'quoted', text, { type: 'monospaced' });
        return this.createInline(parent, 'anchor', text, { type: 'link', target: url, attributes: { role: 'javadoc' } });
      });
    });
    registry.inlineMacro('configprop', function () {
      this.process((parent, target, attrs) => {
        let text = target;
        if (attrs.format === 'envvar') text = target.replace(/[.-]/g, '_').replace(/\[|\]/g, '_').toUpperCase();
        return this.createInline(parent, 'quoted', text, { type: 'monospaced' });
      });
    });
    return registry;
  }

  // The URL of an image macro target. Targets are relative to the module's images/ directory.
  image(target) {
    const t = String(target ?? '');
    if (!this.imageUrl || /^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(t)) return t;
    this.images.add(t);
    return this.imageUrl(t);
  }

  convertPage(page) {
    const raw = fs.readFileSync(page.file, 'utf-8');
    // The id of the document title ([[id]] before "= Title"). A page whose title comes from an
    // included page gets the id of that title, known once the document is parsed.
    const header = raw.match(/^([\s\S]*?)^= /m)?.[1] ?? '';
    const rootId = header.match(/^\[\[([^\],]+)/m)?.[1] ?? '';
    const src = this.rewriteXrefs(raw, page.module, page.rel);
    const missing = { noted: false };
    const doc = asciidoctor.load(src, {
      safe: 'unsafe',
      backend: 'springmd',
      base_dir: path.dirname(page.file),
      extension_registry: this.registry(page, missing),
      // Attributes given here cannot be changed later: page-root-id only when known.
      attributes: { ...this.attributes, ...(rootId ? { 'page-root-id': rootId } : {}), 'attribute-missing': 'skip', idprefix: '', idseparator: '-' },
    });
    if (!rootId && doc.getId()) doc.setAttribute('page-root-id', doc.getId());
    const md = new Writer(this, page, doc).document(doc);
    return md;
  }
}

// ---------------------------------------------------------------------------
// AST -> Markdown
// ---------------------------------------------------------------------------
class Writer {
  constructor(docs, page, doc) {
    this.docs = docs;
    this.page = page;
    this.doc = doc;
    this.p = new Protector();
    this.section = null;
  }

  // Convert inline AsciiDoc content of a node to Markdown text.
  inline(text) {
    if (text === undefined || text === null) return '';
    let s = this.p.restore(escapeText(decodeEntities(String(text))));
    return s;
  }

  translate(kind, md, extra = {}) {
    const t = this.docs.translator;
    if (!t) return md;
    return t.lookup({ kind, md, page: this.page, section: this.section, ...extra }) ?? md;
  }

  document(doc) {
    activeWriter = this;
    const title = doc.getDocumentTitle();
    const id = doc.getAttribute('page-root-id');
    this.section = id;
    const finish = md => md.replace(/\n{3,}/g, '\n\n').trim() + '\n';
    // A page without a document title ("= Title") takes the title of its first section. Make that
    // section the page title instead of repeating it below (their anchors would collide).
    const [first, ...others] = doc.getBlocks();
    if (!doc.hasHeader() && first?.getContext() === 'section' && first.getLevel() === 1 && first.getTitle() === title) {
      const sid = first.getId();
      this.section = sid;
      const head = `# ${this.translate('title', this.inline(title), { id: sid })}${sid ? ` {#${sid}}` : ''}\n\n`;
      return finish(head + [this.blocks(first), ...others.map(b => this.block(b))].filter(s => s && s.trim()).join('\n\n'));
    }
    const head = title ? `# ${this.translate('title', this.inline(title), { id })}${id ? ` {#${id}}` : ''}\n\n` : '';
    return finish(head + this.blocks(doc));
  }

  // Asciidoctor replaces passthroughs (`+...+`, $$...$$, pass:[]) with placeholders
  // (\u0096<n>\u0097) before the other substitutions and restores them at the end. Text that is
  // protected here never reaches that last step, so restore the passthroughs it contains first.
  // The placeholders are stored on the block whose text is being substituted: the node's parent.
  restorePass(node, s) {
    if (typeof s !== 'string' || !s.includes('\u0096')) return s;
    const owner = node.getParent?.();
    return owner?.$restore_passthroughs ? owner.$restore_passthroughs(s) : s;
  }

  inlineNode(name, node) {
    const P = s => this.p.protect(s);
    switch (name) {
      case 'inline_quoted': {
        const text = node.getText();
        switch (node.getType()) {
          // Attribute references are substituted after quotes: do it here, before the code span
          // is protected from later substitutions.
          case 'monospaced': return P(codeSpan(decodeEntities(this.p.restore(this.restorePass(node, this.doc.$sub_attributes(text))), true)));
          case 'strong': return P('**') + text + P('**');
          case 'emphasis': return P('*') + text + P('*');
          case 'superscript': return P('<sup>') + text + P('</sup>');
          case 'subscript': return P('<sub>') + text + P('</sub>');
          // stem:[...]: the site does not render math; show the formula source as code.
          case 'asciimath':
          case 'latexmath': return P(codeSpan(decodeEntities(this.p.restore(this.restorePass(node, text)), true)));
          case 'mark': return P('<mark>') + text + P('</mark>');
          case 'double': return `“${text}”`;
          case 'single': return `‘${text}’`;
          default: return text;
        }
      }
      case 'inline_anchor': {
        const type = node.getType();
        const text = node.getText();
        if (type === 'link') {
          const target = this.restorePass(node, node.getTarget());
          let label = text ?? target;
          if (node.getAttribute('role') === 'javadoc') label = P(codeSpan(decodeEntities(this.restorePass(node, String(text)), true)));
          if (!text || text === target || node.hasRole?.('bare')) return P(`<${target}>`);
          const url = /[\s()<>]/.test(target) ? `<${target}>` : target;
          return P('[') + label + P(`](${url})`);
        }
        if (type === 'xref') {
          const refid = node.getAttribute('refid') ?? node.getTarget();
          return P('[') + (text ?? refid) + P(`](#${String(refid).replace(/^#/, '')})`);
        }
        if (type === 'ref' || type === 'bibref') return P(`<a id="${node.getId?.() ?? node.getTarget()}"></a>`);
        return text ?? '';
      }
      case 'inline_break': return `${node.getText()}${P('<br>')}`;
      case 'inline_button': return P(`<kbd>${node.getText()}</kbd>`);
      case 'inline_kbd': return P(`<kbd>${(node.getAttribute('keys') ?? []).join('+')}</kbd>`);
      case 'inline_menu': return P(`**${[node.getAttribute('menu'), ...(node.getAttribute('submenus') ?? []), node.getAttribute('menuitem')].filter(Boolean).join(' > ')}**`);
      case 'inline_image': return P(`![${node.getAttribute('alt') ?? ''}](${this.docs.image(node.getTarget())})`);
      case 'inline_callout': return `(${node.getText()})`;
      case 'inline_footnote': return ` (${node.getText()})`;
      case 'inline_indexterm': return node.getType() === 'visible' ? node.getText() : '';
      default: return node.getText?.() ?? '';
    }
  }

  blocks(parent) {
    return parent.getBlocks().map(b => this.block(b)).filter(s => s && s.trim()).join('\n\n');
  }

  anchor(node) {
    const id = node.getId();
    return id ? `<a id="${id}"></a>\n\n` : '';
  }

  titleLine(node) {
    return node.hasTitle?.() && node.getTitle() ? `**${this.inline(node.getTitle())}**\n\n` : '';
  }

  block(node) {
    // Attribute entries in the body (:name: value) take effect where they appear; Asciidoctor
    // applies them when it converts the block that follows them.
    node.getDocument().playbackAttributes(node.getAttributes());
    const ctx = node.getContext();
    switch (ctx) {
      case 'preamble':
      case 'open':
        return this.blocks(node);
      case 'section': {
        const prev = this.section;
        this.section = node.getId();
        const level = node.getLevel() + 1;
        const title = this.translate('title', this.inline(node.getTitle()), { id: node.getId() });
        const out = `${'#'.repeat(Math.min(level, 6))} ${title}${node.getId() ? ` {#${node.getId()}}` : ''}\n\n${this.blocks(node)}`;
        this.section = prev;
        return out;
      }
      case 'floating_title':
        return `${'#'.repeat(Math.min(node.getLevel() + 1, 6))} ${this.inline(node.getTitle())}${node.getId() ? ` {#${node.getId()}}` : ''}`;
      case 'paragraph': {
        const md = this.inline(node.getContent());
        return this.anchor(node) + this.titleLine(node) + this.translate('paragraph', md);
      }
      case 'admonition': {
        const name = node.getAttribute('name');
        const type = { note: 'info', tip: 'tip', important: 'warning', warning: 'warning', caution: 'danger' }[name] ?? 'info';
        const label = node.getTitle() ? this.inline(node.getTitle()) : name.toUpperCase();
        let inner;
        if (node.getContentModel() === 'compound') inner = this.blocks(node);
        else inner = this.translate('paragraph', this.inline(node.getContent()));
        return this.anchor(node) + container(type, label, inner);
      }
      case 'listing':
      case 'literal': {
        if (node.getStyle() === 'configprops') return this.anchor(node) + this.titleLine(node) + this.configprops(node);
        const lang = node.getAttribute('language') ?? (ctx === 'literal' ? 'text' : '');
        const code = decodeEntities(String(node.getContent() ?? ''), true);
        return this.anchor(node) + this.titleLine(node) + fenced(lang, code);
      }
      case 'pass':
        return node.getContent();
      case 'colist':
        return node.getItems().map((item, i) => `${i + 1}. ${indent(this.inline(item.getText()), 3)}`).join('\n');
      case 'ulist':
      case 'olist': {
        const items = node.getItems().map((item, i) => {
          const marker = ctx === 'ulist' ? '- ' : `${i + 1}. `;
          let text = this.inline(item.getText());
          if (item.getAttribute('checkbox') !== undefined && item.hasAttribute?.('checkbox'))
            text = `${item.hasAttribute('checked') ? '[x]' : '[ ]'} ${text}`;
          const blocks = this.blocks(item);
          return marker + indent(blocks ? `${text}\n\n${blocks}` : text, marker.length);
        });
        const loose = node.getItems().some(item => item.getBlocks().length);
        const md = items.join(loose ? '\n\n' : '\n');
        return this.anchor(node) + this.titleLine(node) + this.translate('list', md);
      }
      case 'dlist':
        return this.anchor(node) + this.titleLine(node) + node.getItems().map(([terms, dd]) => {
          const term = terms.map(t => `**${this.inline(t.getText()).trim()}**`).join(', ');
          const text = dd?.hasText?.() ? this.inline(dd.getText()) : '';
          const blocks = dd ? this.blocks(dd) : '';
          const body = [text, blocks].filter(Boolean).join('\n\n');
          return `- ${indent(body ? `${term}: ${body}` : term, 2)}`;
        }).join('\n');
      case 'table':
        return this.anchor(node) + this.titleLine(node) + this.table(node);
      case 'example':
        if (node.getStyle() === 'tabs' || node.hasAttribute?.('tabs')) return this.tabs(node);
        return this.anchor(node) + this.titleLine(node) + this.blocks(node);
      case 'sidebar':
        return this.anchor(node) + container('info', node.getTitle() ? this.inline(node.getTitle()) : '', this.blocks(node));
      case 'quote':
      case 'verse': {
        const inner = ctx === 'verse' ? this.inline(node.getContent()) : this.blocks(node);
        return inner.split('\n').map(l => `> ${l}`).join('\n');
      }
      case 'image':
        return `![${node.getAttribute('alt') ?? ''}](${this.docs.image(node.getAttribute('target'))})`;
      case 'thematic_break':
        return '---';
      case 'page_break':
      case 'toc':
        return '';
      default:
        this.docs.warnings.push(`unhandled block ${ctx} in ${this.page.rel}`);
        return node.getBlocks?.().length ? this.blocks(node) : '';
    }
  }

  configprops(node) {
    let source = decodeEntities(String(node.getContent() ?? ''), true);
    let props;
    // A few upstream samples indent with tabs, which YAML does not allow.
    if (/^	/m.test(source)) source = source.replace(/^	+/gm, t => '  '.repeat(t.length));
    try { props = yamlToProperties(source); } catch (e) {
      this.docs.warnings.push(`configprops yaml error in ${this.page.rel}: ${e.message}`);
      return fenced('yaml', source);
    }
    return container('code-group', null, `${fenced('properties', props, 'Properties')}\n\n${fenced('yaml', source, 'YAML')}`);
  }

  tabs(node) {
    const dlist = node.getBlocks().find(b => b.getContext() === 'dlist');
    if (!dlist) return this.blocks(node);
    const tabs = dlist.getItems().map(([terms, dd]) => ({
      name: decodeEntities(terms.map(t => t.getText()).join(', '), true),
      text: dd?.hasText?.() ? this.inline(dd.getText()) : '',
      blocks: dd ? dd.getBlocks() : [],
    }));
    const codeOnly = tabs.every(t => !t.text && t.blocks.length === 1 && ['listing', 'literal'].includes(t.blocks[0].getContext()) && t.blocks[0].getStyle() !== 'configprops');
    if (codeOnly) {
      return container('code-group', null, tabs.map((t) => {
        const b = t.blocks[0];
        const lang = b.getAttribute('language') ?? '';
        return fenced(lang, decodeEntities(String(b.getContent() ?? ''), true), t.name);
      }).join('\n\n'));
    }
    return tabs.map(t => `**${t.name}**\n\n${[t.text, ...t.blocks.map(b => this.block(b))].filter(Boolean).join('\n\n')}`).join('\n\n');
  }

  cellText(cell) {
    let text;
    if (cell.getStyle() === 'asciidoc') {
      const inner = cell.getInnerDocument();
      const w = new Writer(this.docs, this.page, this.doc);
      w.p = this.p;
      text = w.blocks(inner);
    } else {
      text = this.inline(cell.getText());
    }
    return text.trim().replace(/\n{2,}/g, '<br><br>').replace(/\n/g, ' ').replace(/\|/g, '\\|');
  }

  table(node) {
    const rows = node.getRows();
    const head = rows.getHead().map(r => r.map(c => this.cellText(c)));
    const body = [...rows.getBody(), ...rows.getFoot()].map(r => r.map(c => this.cellText(c)));
    const cols = Math.max(...[...head, ...body].map(r => r.length));
    const header = head[0] ?? Array(cols).fill(' ');
    const line = r => `| ${r.join(' | ')} |`;
    return [line(header), line(Array(cols).fill('---')), ...body.map(line)].join('\n');
  }
}
