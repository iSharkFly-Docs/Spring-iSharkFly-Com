// Look up existing Chinese translations for blocks of the 4.x documentation.
import { words, normMd, ratio, salient, covered, zhFits } from './tm.mjs';

const NOTE_PREFIX = /^(?:> ?)?\*\*(?:注|提示|警告|重要|小心|注意)[^*]*\*\*[:：]?\s*/;

export class Translator {
  constructor(tm, docs, { threshold = 0.8, titleThreshold = 0.75 } = {}) {
    this.docs = docs;
    this.threshold = threshold;
    this.titleThreshold = titleThreshold;
    this.pairs = tm.pairs.map(p => ({ ...p, w: words(p.en) }));
    this.titles = tm.titles.map(t => ({ ...t, w: words(t.en) }));
    this.redirects = tm.redirects ?? null;
    this.log = [];
    // Inverted index over words that are not too common.
    const df = new Map();
    for (const p of this.pairs) for (const w of new Set(p.w)) df.set(w, (df.get(w) ?? 0) + 1);
    this.index = new Map();
    this.pairs.forEach((p, i) => {
      for (const w of new Set(p.w)) {
        if (df.get(w) > 150) continue;
        if (!this.index.has(w)) this.index.set(w, []);
        this.index.get(w).push(i);
      }
    });
    this.used = new Map();
  }

  best(md, pageKey) {
    const w = words(normMd(md));
    if (w.length < 4) return null;
    const counts = new Map();
    for (const x of new Set(w)) for (const i of this.index.get(x) ?? []) counts.set(i, (counts.get(i) ?? 0) + 1);
    const top = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 25);
    let best = null;
    const newTerms = salient(md.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1'));
    for (const [i] of top) {
      const p = this.pairs[i];
      let r = ratio(w, p.w);
      if (p.page === pageKey) r += 0.01;
      const agree = covered(newTerms, p.raw ?? p.en) && covered(salient(p.raw ?? p.en), md.replace(/\]\([^)]*\)/g, ']'))
        && zhFits(p.zh.replace(NOTE_PREFIX, ''), md.replace(/\]\([^)]*\)/g, ']'));
      if (!best || (agree && !best.agree) || (agree === best.agree && r > best.r)) best = { p, r, agree };
    }
    return best;
  }

  lookup({ kind, md, page, id }) {
    const pageKey = `${page.module}:${page.rel}`;
    if (kind === 'title') return this.title(md, id, pageKey);
    const best = this.best(md, pageKey);
    if (!best) return null;
    this.log.push({ page: pageKey, kind, r: Number(best.r.toFixed(3)), en: md, zh: best.p.zh, oldEn: best.p.en, accepted: best.agree && best.r >= this.threshold, agree: best.agree });
    if (!best.agree || best.r < this.threshold) return null;
    return this.adapt(best.p.zh, md);
  }

  title(md, id, pageKey) {
    const w = words(normMd(md));
    let best = null;
    for (const t of this.titles) {
      let r = ratio(w, t.w);
      if (t.newId && t.newId === id) r += 0.2;
      if (!best || r > best.r) best = { t, r };
    }
    if (!best || best.r < this.titleThreshold + (w.length <= 2 ? 0.2 : 0)) return null;
    return best.t.zh.replace(/[`*_]/g, '').trim();
  }

  // Make an old Chinese paragraph fit the new page: drop the GitBook note prefix,
  // retarget or drop stale links, and reuse the links of the English paragraph.
  adapt(zh, englishMd) {
    let s = zh.replace(NOTE_PREFIX, '');
    const englishLinks = [...englishMd.matchAll(/\[(`[^`]+`)\]\(([^)]+)\)/g)].map(m => ({ code: m[1], url: m[2] }));
    // Links whose text is prose (not code): candidates for retargeting stale Chinese links.
    const proseLinks = [...englishMd.matchAll(/\[([^\]`][^\]]*)\]\(([^)]+)\)/g)].map(m => m[2]);
    const stale = url => !/^https?:/.test(url)
      || /docs\.spring\.io\/spring-boot\/docs\//.test(url)
      || /github\.com\/(cwiki-us-spring-guides|qibaoguang)\//.test(url)
      || /gitbook\.(io|com)/.test(url)
      || /docs\.spring\.io\/spring\/docs\//.test(url)
      || /github\.com\/spring-projects\/spring-boot\/(tree|blob)\/v[12]\./.test(url)
      || /docs\.spring\.io\/.*\d+\.\d+\.\d+(\.RELEASE)?\//.test(url);
    const zhLinks = [...s.matchAll(/\[([^\]`][^\]]*)\]\(([^)]*)\)/g)];
    const sameShape = zhLinks.length === proseLinks.length;
    let k = -1;
    s = s.replace(/\[([^\]]*)\]\(([^)]*)\)/g, (all, text, url) => {
      const isCode = /^`[^`]+`$/.test(text);
      if (!isCode) k++;
      const anchor = url.match(/docs\.spring\.io\/spring-boot\/docs\/[^/]+\/reference\/htmlsingle\/?#(.+)$/);
      if (anchor) {
        const target = this.docs.redirects.get(anchor[1]);
        if (target) return `[${text}](${this.docs.pageUrl(target.module, target.page, target.id)})`;
      }
      // The English paragraph is authoritative for 4.x: reuse its links when they line up.
      if (!isCode && sameShape) return `[${text}](${proseLinks[k]})`;
      if (!stale(url)) return all;
      if (isCode) {
        const replacement = englishLinks.find(l => l.code === text);
        return replacement ? `[${text}](${replacement.url})` : text;
      }
      return sameShape ? `[${text}](${proseLinks[k]})` : text;
    });
    for (const { code, url } of englishLinks) {
      const re = new RegExp(`(?<!\\[)${code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\]\\()`);
      s = s.replace(re, `[${code}](${url})`);
    }
    return s.replace(/\{\{/g, '&#123;&#123;').replace(/\}\}/g, '&#125;&#125;').trim();
  }
}
