import { computed } from 'vue';
import { useData } from 'vitepress';

type Reading = 'zh' | 'en';

type SwitcherConfig = {
  enPrefix: string;
  // 每种语言已有的页面（相对该语言根目录的 .md 路径），用来判断切换后对应页面是否存在。
  pages: Record<Reading, string[]>;
};

export type SwitcherLink = { text: string; link: string; lang?: string; active: boolean };

const READING_LANGUAGES = [
  { key: 'zh', text: '简体中文', lang: 'zh-CN' },
  { key: 'en', text: 'English', lang: 'en-US' },
] as const;

function pageUrl(base: string, page: string) {
  return base + page.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '');
}

export function useLanguageSwitcher() {
  const { page, theme, hash } = useData();
  const config = computed(() => theme.value.languageSwitcher as SwitcherConfig);

  const current = computed(() => {
    let rest = page.value.relativePath;
    const enDir = config.value.enPrefix.replace(/^\//, '') + '/';
    const reading: Reading = rest.startsWith(enDir) ? 'en' : 'zh';
    if (reading === 'en')
      rest = rest.slice(enDir.length);
    return { reading, page: rest };
  });

  // 对应语言有同一页面就跳到该页面，否则跳到该语言的首页。
  function linkFor(reading: Reading, keepHash: boolean) {
    const base = reading === 'en' ? config.value.enPrefix + '/' : '/';
    const pages = config.value.pages[reading] ?? [];
    if (!pages.includes(current.value.page))
      return base;
    return pageUrl(base, current.value.page) + (keepHash ? hash.value : '');
  }

  const isZh = computed(() => current.value.reading === 'zh');

  const readingLanguages = computed<SwitcherLink[]>(() => READING_LANGUAGES.map(reading => ({
    text: reading.text,
    lang: reading.lang,
    link: linkFor(reading.key, true),
    active: reading.key === current.value.reading,
  })));

  const labels = computed(() => isZh.value
    ? { menu: '切换语言', reading: '阅读语言' }
    : { menu: 'Change language', reading: 'Language' });

  const currentLabel = computed(() =>
    READING_LANGUAGES.find(reading => reading.key === current.value.reading)!.text);

  return { readingLanguages, labels, currentLabel, isZh };
}
