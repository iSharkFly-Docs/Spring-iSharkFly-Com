// Build a GitBook-style SUMMARY.md (used by the site's sidebar) from an Antora component's nav files.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

// externalNav(target, externalBase) gives the lines that replace a nav include that is not in the
// source (the nav of a documentation set published separately).
export function buildSummary(docs, { title = 'Table of contents', translateTitle = t => t, externalNav = () => [] } = {}) {
  const antora = docs.antora;
  const base = docs.externalBase;

  const expand = (file, module) => {
    const out = [];
    for (const line of fs.readFileSync(file, 'utf-8').split(/\r?\n/)) {
      const inc = line.match(/^include::([^\[]+)\[\]/);
      if (inc) {
        const r = docs.resolveId(inc[1], module, 'page');
        const f = docs.resourceFile(r);
        if (fs.existsSync(f)) out.push(...expand(f, r.module).map(l => ({ ...l })));
        else out.push(...externalNav(inc[1], base).map(text => ({ text, module })));
        continue;
      }
      out.push({ text: line, module });
    }
    return out;
  };

  // The nav files listed in antora.yml (each in its module), else a nav.adoc next to it.
  const descriptor = path.join(antora, 'antora.yml');
  const navs = fs.existsSync(descriptor) ? (yaml.load(fs.readFileSync(descriptor, 'utf-8'))?.nav ?? []) : [];
  const lines = navs.length
    ? navs.flatMap(n => expand(path.join(antora, n), n.match(/^modules\/([^/]+)\//)?.[1] ?? 'ROOT'))
    : expand(path.join(antora, 'nav.adoc'), 'ROOT');
  const summary = [`# ${title}`, ''];
  for (const { text, module } of lines) {
    const m = text.match(/^(\*+)\s+(.*)$/);
    if (!m) continue;
    const depth = m[1].length;
    // Attribute references, e.g. Spring Framework's {spring-framework-wiki}[Wiki] entries.
    let content = m[2].trim();
    for (let i = 0; i < 5 && /\{[\w-]+\}/.test(content); i++)
      content = content.replace(/\{([\w-]+)\}/g, (all, a) => docs.attributes?.[a] ?? all);
    const pad = '  '.repeat(depth - 1);
    if (/^\[.*\]\(.*\)$/.test(content)) { summary.push(`${pad}* ${content}`); continue; }
    const url = content.match(/^(https?:\/\/[^\[\s]+)\[([^,\]]*)/);
    if (url) { summary.push(`${pad}* [${url[2] || url[1]}](${url[1]})`); continue; }
    const x = content.match(/^xref:([^\[]+)\[([^\]]*)\]$/);
    if (!x) { summary.push(`${pad}* ${translateTitle(content)}`); continue; }
    const [res, fragment] = x[1].split('#');
    const r = docs.resolveId(res, module);
    let label = x[2].split(',')[0];
    if (label.includes('=')) label = '';
    if (r.component || r.family === 'attachment' || r.path.endsWith('.html')) {
      const { url, title: t } = docs.xrefTarget(r, fragment);
      summary.push(`${pad}* [${(label || t || r.path).replace(/`/g, '')}](${url})`);
      continue;
    }
    const key = docs.pageKey(r.module, r.path);
    if (!label) label = docs.titles.get(fragment ? `${key}#${fragment}` : key) ?? r.path;
    label = label.replace(/`/g, '');
    summary.push(`${pad}* [${translateTitle(label, key)}](${docs.outFile(r.module, r.path)}${fragment ? `#${fragment}` : ''})`);
  }
  return summary.join('\n') + '\n';
}
