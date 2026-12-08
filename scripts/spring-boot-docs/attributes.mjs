// Rebuild the Antora AsciiDoc attributes that Spring Boot's build generates
// (see buildSrc/.../antora/AntoraAsciidocAttributes.java).
import fs from 'node:fs';
import path from 'node:path';

function parseProperties(text) {
  const out = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const i = line.indexOf('=');
    if (i < 0) continue;
    out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return out;
}

// Find the text between the brace that starts at `open` and its matching brace.
function block(text, open) {
  let depth = 0;
  let inStr = null;
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      if (c === '\\') i++;
      else if (c === inStr) inStr = null;
      continue;
    }
    if (c === '/' && text[i + 1] === '/') { i = text.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === '/' && text[i + 1] === '*') { i = text.indexOf('*/', i) + 1; continue; }
    if (c === '"' || c === "'") inStr = c;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return text.slice(open + 1, i);
  }
  throw new Error('unbalanced');
}

function paren(text, open) {
  let depth = 0;
  let inStr = null;
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      if (c === '\\') i++;
      else if (c === inStr) inStr = null;
      continue;
    }
    if (c === '/' && text[i + 1] === '/') { i = text.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === '"' || c === "'") inStr = c;
    else if (c === '(') depth++;
    else if (c === ')' && --depth === 0) return text.slice(open + 1, i);
  }
  throw new Error('unbalanced');
}

class LinkedVersion {
  constructor(v) { this.v = String(v); }
  parts() { return this.v.split(/[.-]/); }
  componentInts() { return this.parts().map(Number); }
  major() { return this.parts()[0]; }
  minor() { return this.parts()[1]; }
  patch() { return this.parts()[2]; }
  toString(sep) { return sep === undefined ? this.v : this.v.split('.').join(sep); }
  forAntora() { const p = this.parts(); return `${p[0]}.${p[1]}` + (this.v.endsWith('SNAPSHOT') ? '-SNAPSHOT' : ''); }
  forMajorMinorGeneration() { const p = this.parts(); return `${p[0]}.${p[1]}.x` + (this.v.endsWith('SNAPSHOT') ? '-SNAPSHOT' : ''); }
}

// Java's String.formatted for the patterns the BOM uses (%s, %d, %02d).
function formatted(fmt, args) {
  args = args.flat();
  let i = 0;
  return fmt.replace(/%(0?\d*)([sd])/g, (_, width, type) => {
    let v = String(args[i++]);
    if (type === 'd' && width) v = v.padStart(Number(width), width.startsWith('0') ? '0' : ' ');
    return v;
  });
}

function evalArgs(argText, version) {
  const js = argText
    .replace(/version\s*->/g, '(version) =>')
    .replace(/\.formatted\(/g, '.__formatted(');
  // eslint-disable-next-line no-new-func
  const fn = new Function('version', `return [${js}];`);
  const values = fn(version);
  return values.map(v => (typeof v === 'function' ? v(version) : v));
}

Object.defineProperty(String.prototype, '__formatted', {
  value(...args) { return formatted(String(this), args); },
  configurable: true,
});

// Expand "org.springframework.[aop|aot]" style package patterns.
function expandPackages(pkg) {
  const m = pkg.match(/^(.*)\[([^\]]+)\](.*)$/);
  if (!m) return [pkg];
  return m[2].split('|').flatMap(alt => expandPackages(m[1] + alt + m[3]));
}

const LINK_TYPES = { site: 'site', github: 'github', docs: 'docs', javadoc: 'javadoc', releaseNotes: 'release-notes', layersXsd: 'layers-xsd' };

function parseLinks(body, root, version, urls, packages) {
  let i = 0;
  const re = /\b(site|github|docs|javadoc|releaseNotes|layersXsd|module)\s*\(/g;
  let m;
  while ((m = re.exec(body))) {
    const open = m.index + m[0].length - 1;
    const args = paren(body, open);
    const after = open + args.length + 2;
    if (m[1] === 'module') {
      const names = evalArgs(args, version);
      const braceAt = body.indexOf('{', after);
      const inner = block(body, braceAt);
      parseLinks(inner, names[0], version, urls, packages);
      re.lastIndex = braceAt + inner.length + 2;
      continue;
    }
    const [rawUrl, ...pkgs] = evalArgs(args, new LinkedVersion(version));
    const url = String(rawUrl).replace(/\{version\}/g, version);
    const name = `url-${root}-${LINK_TYPES[m[1]]}`;
    urls[name] = url;
    for (const p of pkgs.flatMap(expandPackages))
      packages[`javadoc-location-${p.replace(/\./g, '-')}`] = `{${name}}`;
    re.lastIndex = after;
  }
}

export function buildAttributes(repoDir) {
  const gradleProps = parseProperties(fs.readFileSync(path.join(repoDir, 'gradle.properties'), 'utf-8'));
  const bom = fs.readFileSync(path.join(repoDir, 'platform/spring-boot-dependencies/build.gradle'), 'utf-8');
  const version = gradleProps.version;
  const attrs = {};

  attrs['build-type'] = 'opensource';
  attrs['github-repo'] = 'spring-projects/spring-boot';
  attrs['github-ref'] = version.endsWith('-SNAPSHOT') ? version.replace(/\.\d+-SNAPSHOT$/, '.x') : `v${version}`;

  const versions = {};
  const urls = {};
  const packages = {};
  const libRe = /\blibrary\("([^"]+)",\s*"([^"]+)"\)\s*\{/g;
  let m;
  while ((m = libRe.exec(bom))) {
    const [, name, rawVersion] = m;
    const libVersion = rawVersion.replace(/\$\{(\w+)\}/g, (_, k) => gradleProps[k] ?? '');
    const body = block(bom, m.index + m[0].length - 1);
    const linksMatch = body.match(/\blinks\s*(?:\(\s*"([^"]+)"\s*\))?\s*\{/);
    const root = linksMatch?.[1] ?? name.replace(/-/g, '').replace(/ /g, '-').toLowerCase();
    versions[`version-${root}`] = libVersion;
    if (linksMatch) {
      const linksBody = block(body, linksMatch.index + linksMatch[0].length - 1);
      parseLinks(linksBody, root, libVersion, urls, packages);
      for (const mm of linksBody.matchAll(/\bmodule\(\s*"([^"]+)"/g))
        versions[`version-${mm[1]}`] = libVersion;
    }
  }
  Object.assign(attrs, versions);
  attrs['version-spring-boot'] = version;
  attrs['version-native-build-tools'] = gradleProps.nativeBuildToolsVersion;
  attrs['version-graal'] = gradleProps.graalVersion;
  attrs['version-protobuf-gradle-plugin'] = gradleProps.protobufGradlePluginVersion;

  const release = /-(M|RC)\d+$/.test(version) ? 'milestone' : version.endsWith('SNAPSHOT') ? 'snapshot' : 'release';
  attrs['url-artifact-repository'] = release === 'release' ? 'https://repo.maven.apache.org/maven2' : `https://repo.spring.io/${release}`;
  attrs['artifact-release-type'] = release;
  attrs['build-and-artifact-release-type'] = `opensource-${release}`;

  attrs['url-javase-javadoc'] = 'https://docs.oracle.com/en/java/javase/17/docs/api';
  attrs['javadoc-location-java'] = '{url-javase-javadoc}/java.base';
  attrs['javadoc-location-java-beans'] = '{url-javase-javadoc}/java.desktop';
  attrs['javadoc-location-java-sql'] = '{url-javase-javadoc}/java.sql';
  attrs['javadoc-location-javax'] = '{url-javase-javadoc}/java.base';
  attrs['javadoc-location-javax-management'] = '{url-javase-javadoc}/java.management';
  attrs['javadoc-location-javax-net'] = '{url-javase-javadoc}/java.base';
  attrs['javadoc-location-javax-sql'] = '{url-javase-javadoc}/java.sql';
  attrs['javadoc-location-javax-xml'] = '{url-javase-javadoc}/java.xml';

  Object.assign(attrs, Object.fromEntries(Object.entries(urls).sort()));
  Object.assign(attrs, Object.fromEntries(Object.entries(packages).sort()));

  const propsFile = path.join(repoDir, 'buildSrc/src/main/resources/org/springframework/boot/build/antora/antora-asciidoc-attributes.properties');
  Object.assign(attrs, parseProperties(fs.readFileSync(propsFile, 'utf-8')));

  // Resolve {references} between attributes.
  for (let pass = 0; pass < 5; pass++)
    for (const [k, v] of Object.entries(attrs))
      if (typeof v === 'string') attrs[k] = v.replace(/\{([a-zA-Z0-9_.-]+)\}/g, (all, ref) => attrs[ref] ?? all);
  return attrs;
}

if (process.argv[1]?.endsWith('attributes.mjs')) {
  const attrs = buildAttributes(process.argv[2]);
  console.log(Object.keys(attrs).length, 'attributes');
  for (const k of ['version-spring-boot', 'github-ref', 'url-spring-framework-docs', 'url-spring-framework-javadoc', 'javadoc-location-org-springframework-context', 'url-micrometer-docs-implementations', 'url-mongodb-driver-sync-javadoc', 'include-java', 'url-dynatrace-docs-shortlink', 'code-spring-boot'])
    console.log(k, '=', attrs[k]);
}
