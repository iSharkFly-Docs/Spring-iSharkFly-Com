// Build a translation memory from the existing Chinese Spring Boot guide.
//
// The Chinese guide (GitBook, one file per section) translates the 1.4.x reference
// documentation (chapters 1-26 were later updated to 2.1.1). For every Chinese section we find
// the English section it was translated from, align their blocks, and record
// English -> Chinese pairs. Old section ids are mapped to the 4.x pages through Spring Boot's
// redirect.adoc, so the converter can look pairs up per page.
import fs from 'node:fs';
import path from 'node:path';
import Asciidoctor from '@asciidoctor/core';

const asciidoctor = Asciidoctor();

// ---------------------------------------------------------------------------
// Text normalisation and similarity
// ---------------------------------------------------------------------------
export function words(s) {
  return (s.toLowerCase().match(/[a-z0-9]+/g) ?? []);
}

export function normAdoc(s) {
  return s
    .replace(/<<[^,>]+,([^>]+)>>/g, '$1')
    .replace(/<<([^>]+)>>/g, (_, id) => id.replace(/[-_.]/g, ' '))
    .replace(/(?:link:)?(https?:\/\/[^\s\[]+)\[([^\]]*)\]/g, (_, u, t) => t || u)
    .replace(/\{[a-z0-9-]+\}/g, ' ')
    .replace(/[`*_+#]/g, '');
}

export function normMd(s) {
  return s
    .replace(/<a [^>]*><\/a>/g, '')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/[`*_\\[\]]/g, '');
}

// 2 * LCS / (|a| + |b|) over word sequences (like difflib's ratio).
// Terms that must agree between two versions of a paragraph. Code must match exactly;
// CamelCase or numbered words and capitalised words that do not start a sentence must occur.
function codeKey(t) {
  return t.toLowerCase().replace(/\\/g, '').replace(/\([^)]*\)$/, '').replace(/[*\s]+$/g, '').replace(/^[\s@]+/, '').trim();
}

// Does a Chinese paragraph fit an English one? Every code span of the Chinese text must occur
// in the English text, and most Latin words of the Chinese text must occur there too.
export function zhFits(zh, en) {
  const plainZh = zh.replace(/\]\([^)]*\)/g, ']').replace(/https?:\/\/\S+/g, ' ');
  const lowerEn = en.toLowerCase().replace(/\\/g, '');
  for (const m of plainZh.matchAll(/`+([^`]+)`+/g)) {
    const k = codeKey(m[1]);
    if (k && !lowerEn.includes(k)) return false;
  }
  const latin = words(plainZh.replace(/`+[^`]+`+/g, ' '));
  if (!latin.length) return true;
  const enWords = new Set(words(en));
  const hit = latin.filter(w => enWords.has(w) || enWords.has(w.replace(/s$/, '')) || enWords.has(`${w}s`)).length;
  return hit / latin.length >= 0.6;
}

// CJK characters per English word; translations of one paragraph stay within a narrow band.
export function lengthRatio(zh, en) {
  const zhLen = (zh.match(/[一-鿿]/g) ?? []).length + words(zh.replace(/`+[^`]+`+/g, ' ')).length;
  return zhLen / Math.max(words(en).length, 1);
}

export function salient(text) {
  const code = new Set();
  const terms = new Set();
  for (const m of text.matchAll(/`+([^`]+)`+|\+([^+\s][^+]*)\+/g)) {
    const k = codeKey(m[1] ?? m[2]);
    if (k) code.add(k);
  }
  const plain = text.replace(/`+[^`]+`+/g, ' ').replace(/\]\([^)]*\)/g, ']').replace(/https?:\/\/\S+/g, ' ');
  for (const m of plain.matchAll(/(^|[.!?:]\s+|\s)([A-Za-z][\w.-]*\w|\d[\w.]*)/g)) {
    const [, before, w] = m;
    const sentenceStart = before === '' || /[.!?:]/.test(before);
    if (/\d/.test(w) || /[a-z][A-Z]/.test(w) || (!sentenceStart && /^[A-Z]/.test(w) && !/^(I|A)$/.test(w))) {
      const ws = words(w);
      if (ws.length) terms.add(ws.join(' '));
    }
  }
  return { code, terms };
}

export function covered({ code, terms }, text) {
  const lower = text.toLowerCase().replace(/\\/g, '');
  const ws = new Set(words(text));
  return [...code].every(c => lower.includes(c)) && [...terms].every(t => t.split(' ').every(w => ws.has(w)));
}

export function ratio(a, b) {
  if (!a.length || !b.length) return 0;
  const prev = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let diag = 0;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = a[i - 1] === b[j - 1] ? diag + 1 : Math.max(prev[j], prev[j - 1]);
      diag = tmp;
    }
  }
  return (2 * prev[b.length]) / (a.length + b.length);
}

function jaccard(a, b) {
  const A = new Set(a);
  const B = new Set(b);
  if (!A.size || !B.size) return 0;
  let n = 0;
  for (const x of A) if (B.has(x)) n++;
  return n / (A.size + B.size - n);
}

const CJK = /[\u4e00-\u9fff]/;

// ---------------------------------------------------------------------------
// English sections (1.4.7 / 2.1.1)
// ---------------------------------------------------------------------------
export function loadEnglish(dir) {
  const doc = asciidoctor.loadFile(path.join(dir, 'index.adoc'), {
    safe: 'unsafe', base_dir: dir,
    attributes: { sectnums: '', sectnumlevels: 6, 'code-examples': 'NOPE' },
  });
  const sections = [];
  const blockOf = (b) => {
    const ctx = b.getContext();
    if (ctx === 'paragraph') return { kind: 'prose', text: b.getSource() };
    if (ctx === 'admonition') return { kind: 'note', text: b.getContentModel() === 'compound' ? b.getBlocks().map(x => x.getSource?.() ?? '').join('\n') : b.getSource(), name: b.getAttribute('name') };
    if (ctx === 'listing' || ctx === 'literal') return { kind: 'code', text: b.getSource() };
    if (ctx === 'ulist' || ctx === 'olist' || ctx === 'colist') return { kind: 'list', text: b.getItems().map(i => i.text ?? i.getText()).join('\n') };
    if (ctx === 'table') return { kind: 'table', text: '' };
    return null;
  };
  const walk = (node, current, parentIds) => {
    for (const b of node.getBlocks()) {
      if (b.getContext() === 'section') {
        const num = String(b.getSectionNumeral?.() ?? '').replace(/\.$/, '');
        const s = { id: b.getId(), title: b.getTitle(), num, parents: parentIds, blocks: [] };
        sections.push(s);
        walk(b, s, [b.getId(), ...parentIds]);
      } else if (current) {
        const x = blockOf(b);
        if (x) current.blocks.push(x);
        else if (b.getBlocks?.().length && !['ulist', 'olist', 'dlist'].includes(b.getContext())) walk(b, current, parentIds);
      }
    }
  };
  walk(doc, null, []);
  return sections;
}

// ---------------------------------------------------------------------------
// Chinese pages
// ---------------------------------------------------------------------------
export function parseChinese(md) {
  const lines = md.replace(/\r/g, '').split('\n');
  const blocks = [];
  let i = 0;
  let title = '';
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const fence = line.match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(fence[1])) buf.push(lines[i++]);
      i++;
      blocks.push({ kind: 'code', text: buf.join('\n') });
      continue;
    }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^\s*(`{3,}|~{3,})/.test(lines[i])) buf.push(lines[i++]);
    const text = buf.join('\n');
    if (/^#{1,6} /.test(text)) {
      if (!title && /^# /.test(text)) title = text.replace(/^# /, '').trim();
      else blocks.push({ kind: 'heading', text });
      continue;
    }
    if (/^\s*([-*+]|\d+\.) /.test(buf[0])) blocks.push({ kind: 'list', text });
    else if (/^\s*\|/.test(buf[0])) blocks.push({ kind: 'table', text });
    else if (/^(> ?)?\*\*(注|提示|警告|重要|小心|注意)[^*]*\*\*/.test(buf[0]) || /^>/.test(buf[0])) blocks.push({ kind: 'note', text });
    else blocks.push({ kind: 'prose', text });
  }
  return { title, blocks };
}

function tokensOf(block) {
  // language-independent tokens: identifiers, numbers, property names
  const code = block.kind === 'code' ? block.text : (block.text.match(/`[^`]+`/g) ?? []).join(' ');
  return (code.match(/[A-Za-z_][A-Za-z0-9_.$-]{2,}|\d+/g) ?? []).map(t => t.toLowerCase());
}

function pairScore(e, c) {
  if (e.kind === 'code' && c.kind === 'code') return 1 + 3 * ratio(words(e.text), words(c.text));
  if (e.kind === 'code' || c.kind === 'code') return -2;
  if (e.kind === 'table' || c.kind === 'table') return e.kind === c.kind ? 0.5 : -2;
  if (c.kind === 'heading') return -2;
  const kindMatch = e.kind === c.kind ? 0.8 : (e.kind === 'prose' && c.kind === 'note') || (e.kind === 'note' && c.kind === 'prose') ? -0.3 : -0.8;
  const tok = jaccard(tokensOf(e), tokensOf(c));
  const enWords = words(e.text).length;
  const zhChars = (c.text.match(/[\u4e00-\u9fff]/g) ?? []).length + words(c.text).length;
  const lenRatio = zhChars / Math.max(enWords, 1);
  const lenScore = lenRatio > 0.4 && lenRatio < 4 ? 0.4 : -0.4;
  return kindMatch + 1.5 * tok + lenScore;
}

// Needleman-Wunsch style alignment of English and Chinese blocks.
export function align(E, C) {
  const GAP = -0.35;
  const n = E.length;
  const m = C.length;
  const S = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  const T = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
  for (let i = 1; i <= n; i++) { S[i][0] = i * GAP; T[i][0] = 1; }
  for (let j = 1; j <= m; j++) { S[0][j] = j * GAP; T[0][j] = 2; }
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const d = S[i - 1][j - 1] + pairScore(E[i - 1], C[j - 1]);
      const u = S[i - 1][j] + GAP;
      const l = S[i][j - 1] + GAP;
      if (d >= u && d >= l) { S[i][j] = d; T[i][j] = 0; } else if (u >= l) { S[i][j] = u; T[i][j] = 1; } else { S[i][j] = l; T[i][j] = 2; }
    }
  }
  const pairs = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    const t = i > 0 && j > 0 ? T[i][j] : i > 0 ? 1 : 2;
    if (t === 0) { pairs.push([i - 1, j - 1, pairScore(E[i - 1], C[j - 1])]); i--; j--; } else if (t === 1) i--; else j--;
  }
  return { score: S[n][m], pairs: pairs.reverse() };
}

// ---------------------------------------------------------------------------
// redirect.adoc: old anchor -> new page and id
// ---------------------------------------------------------------------------
export function loadRedirects(redirectFile) {
  const map = new Map();
  for (const m of fs.readFileSync(redirectFile, 'utf-8').matchAll(/^\* xref:([a-zA-Z-]+):([^#\[]+)#([^\[]+)\[#([^\]]+)\]/gm)) {
    const [, module, page, newId, oldId] = m;
    map.set(oldId, { module, page, id: newId });
  }
  return map;
}

export function buildMemory({ chineseDir, englishDirs, redirectFile }) {
  const english = Object.fromEntries(Object.entries(englishDirs).map(([v, d]) => [v, loadEnglish(d)]));
  const redirects = loadRedirects(redirectFile);
  const summary = fs.readFileSync(path.join(chineseDir, 'SUMMARY.md'), 'utf-8').split(/\r?\n/);

  const pairs = [];
  const titles = [];
  const report = { pages: 0, chosen: {}, unmapped: 0, pairs: 0, untranslated: 0 };

  for (const line of summary) {
    const m = line.match(/^\s*\* \[(.*)\]\(([^)]+\.md)\)/);
    if (!m) continue;
    const label = m[1].split('\\').join('');
    const num = (label.match(/^(?:[A-Z]|\d+)(?:\.\d+)*/) ?? [''])[0];
    if (!num) continue;
    const file = path.join(chineseDir, m[2]);
    if (!fs.existsSync(file)) continue;
    const zh = parseChinese(fs.readFileSync(file, 'utf-8'));
    const zhTitle = (zh.title || label).replace(/^(?:[A-Z]|\d+)(?:\.\d+)*\.?\s*/, '').trim();
    report.pages++;

    // Choose the English section this page translates.
    let best = null;
    for (const [version, sections] of Object.entries(english)) {
      const sec = sections.find(s => s.num === num);
      if (!sec) continue;
      const a = align(sec.blocks, zh.blocks);
      const codeTok = jaccard(zh.blocks.flatMap(tokensOf), sec.blocks.flatMap(tokensOf));
      const score = a.score / Math.max(sec.blocks.length, zh.blocks.length, 1) + 2 * codeTok;
      if (!best || score > best.score) best = { version, sec, a, score };
    }
    if (!best) continue;
    report.chosen[best.version] = (report.chosen[best.version] ?? 0) + 1;
    const { sec, a } = best;

    // Map the old section (or its nearest ancestor) to a 4.x page.
    const target = [sec.id, ...sec.parents].map(id => redirects.get(id)).find(Boolean);
    if (!target) report.unmapped++;
    const page = target ? `${target.module}:${target.page}` : null;
    const exact = redirects.get(sec.id) ?? null;

    if (CJK.test(zhTitle))
      titles.push({ oldId: sec.id, page, newId: exact?.id ?? null, en: sec.title, zh: zhTitle, version: best.version });

    for (const [ei, ci, s] of a.pairs) {
      const e = sec.blocks[ei];
      const c = zh.blocks[ci];
      if (e.kind === 'code' || e.kind === 'table') continue;
      if (!CJK.test(c.text)) { report.untranslated++; continue; }
      if (s < 0.6) continue;
      // Drop pairs that are probably misaligned or merge several English paragraphs.
      const zhBody = c.text.replace(/^(?:> ?)?\*\*(?:注|提示|警告|重要|小心|注意)[^*]*\*\*\s*/, '');
      const lr = lengthRatio(zhBody, e.text);
      if (!zhFits(zhBody, e.text) || lr < 0.6 || lr > 2.4) { report.rejected = (report.rejected ?? 0) + 1; continue; }
      pairs.push({ oldId: sec.id, page, kind: e.kind, en: normAdoc(e.text), raw: e.text, zh: c.text, zhKind: c.kind, score: Number(s.toFixed(2)), version: best.version, file: m[2] });
      report.pairs++;
    }
  }
  return { pairs, titles, report };
}

// 用法（原中文指南已从仓库删除，需要时从 git 历史中检出）：
//   node tm.mjs <中文指南目录> <输出 json> <v1.4.7 asciidoc 目录> <v2.1.1 asciidoc 目录> <4.x redirect.adoc>
// asciidoc 目录分别为 spring-boot 仓库 v1.4.7.RELEASE 的 spring-boot-docs/src/main/asciidoc 和
// v2.1.1.RELEASE 的 spring-boot-project/spring-boot-docs/src/main/asciidoc。
if (process.argv[1]?.endsWith('tm.mjs')) {
  const [chineseDir, out, en147, en211, redirectFile] = process.argv.slice(2);
  const tm = buildMemory({ chineseDir, englishDirs: { 'v1.4.7': en147, 'v2.1.1': en211 }, redirectFile });
  const slim = {
    source: 'Chinese Spring Boot guide (GitBook), translated from the 1.4.x / 2.1.x reference documentation',
    pairs: tm.pairs.map(({ oldId, page, kind, en, raw, zh }) => ({ oldId, page, kind, en, raw, zh })),
    titles: tm.titles.map(({ oldId, page, newId, en, zh }) => ({ oldId, page, newId, en, zh })),
  };
  fs.writeFileSync(out, JSON.stringify(slim, null, 1));
  console.log(tm.report, 'titles', tm.titles.length);
}
