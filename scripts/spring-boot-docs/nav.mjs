// Build a GitBook-style SUMMARY.md (used by the site's sidebar) from Spring Boot's Antora nav files.
import fs from 'node:fs';
import path from 'node:path';

// Nav partials of other documentation sets, replaced by links to docs.spring.io.
function externalNav(target, base) {
  if (target.includes('nav-maven-plugin')) return [`** [Maven Plugin](${base}/maven-plugin/index.html)`];
  if (target.includes('nav-gradle-plugin')) return [`** [Gradle Plugin](${base}/gradle-plugin/index.html)`];
  if (target.includes('nav-actuator-rest-api')) return [`** [Actuator](${base}/api/rest/actuator/index.html)`];
  return [];
}

export function buildSummary(docs, { title = 'Table of contents', translateTitle = t => t } = {}) {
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

  const lines = expand(path.join(antora, 'nav.adoc'), 'ROOT');
  const summary = [`# ${title}`, ''];
  for (const { text, module } of lines) {
    const m = text.match(/^(\*+)\s+(.*)$/);
    if (!m) continue;
    const depth = m[1].length;
    const content = m[2].trim();
    const pad = '  '.repeat(depth - 1);
    if (/^\[.*\]\(.*\)$/.test(content)) { summary.push(`${pad}* ${content}`); continue; }
    const x = content.match(/^xref:([^\[]+)\[([^\]]*)\]$/);
    if (!x) { summary.push(`${pad}* ${translateTitle(content)}`); continue; }
    const [res, fragment] = x[1].split('#');
    const r = docs.resolveId(res, module);
    let label = x[2].split(',')[0];
    if (label.includes('=')) label = '';
    if (r.path.endsWith('.html')) {
      summary.push(`${pad}* [${label}](${base}/${r.module}/${r.path})`);
      continue;
    }
    const key = docs.pageKey(r.module, r.path);
    if (!label) label = docs.titles.get(fragment ? `${key}#${fragment}` : key) ?? r.path;
    label = label.replace(/`/g, '');
    summary.push(`${pad}* [${translateTitle(label, key)}](${docs.outFile(r.module, r.path)}${fragment ? `#${fragment}` : ''})`);
  }
  return summary.join('\n') + '\n';
}
