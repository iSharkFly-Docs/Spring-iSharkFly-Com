import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type DefaultTheme } from 'vitepress';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(rootDir, 'docs');

const EN_PREFIX = '/en';
const SITE_URL = 'https://spring.isharkfly.com/';
const FORUM_URL = 'https://www.isharkfly.com';
const REPO_URL = 'https://src.sharkdat.com/iSharkFly-Docs/Spring';
const DOCS_PORTAL_URL = 'https://docs.isharkfly.com/';
const SPRING_FRAMEWORK_BASE = '/spring/spring-framework';
const SPRING_BOOT_BASE = '/spring/spring-boot';
const SPRING_DATA_JPA_BASE = '/spring/spring-data-jpa';
const SPRING_AI_BASE = '/spring/spring-ai';
const SPRING_SECURITY_BASE = '/spring/spring-security';

// iSharkFly links shown as a dropdown at the end of the nav bar.
function isharkflyNav(zh: boolean): DefaultTheme.NavItem {
  return {
    text: 'iSharkFly',
    items: [
      { text: zh ? 'iSharkFly' : 'iSharkFly', link: FORUM_URL },
      { text: zh ? '文档导航' : 'Docs Portal', link: DOCS_PORTAL_URL },
      { text: zh ? '本站源码' : 'Source Code', link: REPO_URL },
    ],
  };
}

const zhThemeText: DefaultTheme.Config = {
  outline: { level: [2, 3], label: '本页目录' },
  docFooter: { prev: '上一页', next: '下一页' },
  darkModeSwitchLabel: '外观',
  lightModeSwitchTitle: '切换到浅色模式',
  darkModeSwitchTitle: '切换到深色模式',
  sidebarMenuLabel: '菜单',
  returnToTopLabel: '回到顶部',
  langMenuLabel: '切换语言',
  skipToContentLabel: '跳到正文',
  notFound: {
    title: '页面未找到',
    quote: '你要找的页面不存在，或者已经被移动。',
    linkLabel: '返回首页',
    linkText: '返回首页',
  },
  footer: {
    message: '基于 MIT 许可证发布。',
    copyright: `版权所有 © 2025-${new Date().getFullYear()} iSharkFly.com`,
  },
};

const zhSearchText = {
  button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
  modal: {
    displayDetails: '显示详细列表',
    resetButtonTitle: '清除查询',
    backButtonTitle: '关闭搜索',
    noResultsText: '没有找到结果',
    footer: {
      selectText: '选择',
      selectKeyAriaLabel: '回车',
      navigateText: '切换',
      navigateUpKeyAriaLabel: '向上',
      navigateDownKeyAriaLabel: '向下',
      closeText: '关闭',
      closeKeyAriaLabel: 'Esc',
    },
  },
};

// 中文侧边栏；英文侧边栏由 mapSidebar 从这里生成。
const sidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Spring 文档和手册',
    link: '/spring/',
    items: [
      { text: 'Spring Framework', link: `${SPRING_FRAMEWORK_BASE}/` },
      { text: 'Spring Boot', link: `${SPRING_BOOT_BASE}/` },
      { text: 'Spring Data JPA', link: `${SPRING_DATA_JPA_BASE}/` },
      { text: 'Spring AI', link: `${SPRING_AI_BASE}/` },
      { text: 'Spring Security', link: `${SPRING_SECURITY_BASE}/` },
    ],
  },
  { text: '联系我们', link: '/CONTACT' },
  { text: '快速导航', link: '/LINKS' },
];

function slugifyKeepingDots(str: string): string {
  return str
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[\u0000-\u001F]/g, '')
    .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,?/]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(\d)/, '_$1')
    .toLowerCase();
}

// 从上游 Antora 文档转换来的参考文档（Spring Framework、Spring Boot、Spring Data JPA、Spring AI、Spring Security）的侧边栏，在构建时由 <base>/SUMMARY.md 生成。
// SUMMARY.md 由 scripts/spring-framework-docs、scripts/spring-boot-docs、scripts/spring-data-jpa-docs、scripts/spring-ai-docs、scripts/spring-security-docs 根据上游 Antora 的 nav 文件生成，目录结构与上游一致。
// 每行一项：“* [标题](页面.md)”、“* [标题](https://外部链接)” 或只有文字的分组 “* 标题”。
function summarySidebar(base: string): DefaultTheme.SidebarItem[] {
  const summaryFile = path.join(srcDir, base, 'SUMMARY.md');
  if (!fs.existsSync(summaryFile))
    return [];

  type Node = DefaultTheme.SidebarItem & { items: Node[] };
  const root: Node = { items: [] };
  const stack: { indent: number; node: Node }[] = [{ indent: -1, node: root }];

  for (const line of fs.readFileSync(summaryFile, 'utf-8').split(/\r?\n/)) {
    const match = line.match(/^(\s*)[*-] (?:\[(.*)\]\(([^)]+)\)|(.+?))\s*$/);
    if (!match)
      continue;
    const [, spaces, rawText, target, label] = match;
    const text = (rawText ?? label).replace(/\\(.)/g, '$1');
    let link: string | undefined;
    if (target && /^https?:/.test(target))
      link = target;
    else if (target)
      link = `${base}/${target}`
        .replace(/(^|\/)(README|index)\.md(?=#|$)/, '$1')
        .replace(/\.md(?=#|$)/, '');
    const node: Node = { text, ...(link ? { link } : {}), items: [] };

    while (stack[stack.length - 1].indent >= spaces.length)
      stack.pop();
    stack[stack.length - 1].node.items.push(node);
    stack.push({ indent: spaces.length, node });
  }

  const finish = (nodes: Node[]): DefaultTheme.SidebarItem[] => nodes.map(({ items, ...item }) =>
    items.length ? { ...item, collapsed: true, items: finish(items) } : item);

  return [
    { text: '← Spring 文档和手册', link: '/spring/' },
    ...finish(root.items),
  ];
}

const enThemeText: DefaultTheme.Config = {
  outline: { level: [2, 3], label: 'On this page' },
  footer: {
    message: 'Released under the MIT License.',
    copyright: `Copyright © 2025-${new Date().getFullYear()} iSharkFly.com`,
  },
};

// 侧边栏只维护中文一份，英文侧边栏的文字由下表翻译，没有列出的保持原文。
const enSidebarText: Record<string, string> = {
  'Spring 文档和手册': 'Spring Docs',
  '联系我们': 'Contact',
  '快速导航': 'Quick Navigation',
};

// 列出某个目录下的 .md 页面（相对路径）；根目录下跳过 en、public。
function listPages(dir: string, rel = ''): string[] {
  if (!fs.existsSync(dir))
    return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const entryRel = rel + entry.name;
    if (entry.isDirectory()) {
      if (!rel && ['en', 'public'].includes(entry.name))
        return [];
      return listPages(path.join(dir, entry.name), `${entryRel}/`);
    }
    return entry.name.endsWith('.md') ? [entryRel] : [];
  });
}

const pagesByLanguage = {
  zh: listPages(srcDir),
  en: listPages(path.join(srcDir, 'en')),
};
const enPages = new Set(pagesByLanguage.en);

// 站内链接对应的 .md 页面，例如 /work/ -> work/index.md，/ai/9537-mac -> ai/9537-mac.md。
function linkToPages(link: string): string[] {
  const p = link.replace(/^\//, '').replace(/[#?].*$/, '');
  if (p === '' || p.endsWith('/'))
    return [`${p}index.md`];
  if (p.endsWith('.md'))
    return [p];
  return [`${p}.md`, `${p}/index.md`];
}

// 英文版有这一页就指向 /en/...，否则仍指向中文页面，避免 404。
function enLink(link: string) {
  if (!link.startsWith('/'))
    return link;
  return linkToPages(link).some(page => enPages.has(page)) ? EN_PREFIX + link : link;
}

function mapSidebar(
  items: DefaultTheme.SidebarItem[],
  mapLink: (link: string) => string,
  mapText: (text: string) => string,
): DefaultTheme.SidebarItem[] {
  return items.map(item => ({
    ...item,
    ...(item.text ? { text: mapText(item.text) } : {}),
    ...(item.link ? { link: mapLink(item.link) } : {}),
    ...(item.items ? { items: mapSidebar(item.items, mapLink, mapText) } : {}),
  }));
}

// https://vitepress.dev/reference/site-config
export default defineConfig({
  srcDir: 'docs',
  lang: 'zh-CN',
  title: 'Spring 文档和手册',
  description: 'Spring 中文文档 - iSharkFly',
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      title: 'Spring 文档和手册',
      description: 'Spring 中文文档 - iSharkFly',
      themeConfig: {
        ...zhThemeText,
        nav: [
          { text: '主页', link: '/' },
          { text: 'Spring', link: '/spring/' },
          { text: 'Spring Framework', link: `${SPRING_FRAMEWORK_BASE}/` },
          { text: 'Spring Boot', link: `${SPRING_BOOT_BASE}/` },
          { text: 'Spring Data JPA', link: `${SPRING_DATA_JPA_BASE}/` },
          { text: 'Spring AI', link: `${SPRING_AI_BASE}/` },
          { text: 'Spring Security', link: `${SPRING_SECURITY_BASE}/` },
          isharkflyNav(true),
        ],
        sidebar: {
          [`${SPRING_FRAMEWORK_BASE}/`]: summarySidebar(SPRING_FRAMEWORK_BASE),
          [`${SPRING_BOOT_BASE}/`]: summarySidebar(SPRING_BOOT_BASE),
          [`${SPRING_DATA_JPA_BASE}/`]: summarySidebar(SPRING_DATA_JPA_BASE),
          [`${SPRING_AI_BASE}/`]: summarySidebar(SPRING_AI_BASE),
          [`${SPRING_SECURITY_BASE}/`]: summarySidebar(SPRING_SECURITY_BASE),
          '/': sidebar,
        },
      },
    },
    en: {
      label: 'English',
      lang: 'en-US',
      link: `${EN_PREFIX}/`,
      title: 'Spring Docs',
      description: 'Spring Docs - iSharkFly',
      themeConfig: {
        ...enThemeText,
        nav: [
          { text: 'Home', link: `${EN_PREFIX}/` },
          { text: 'Spring', link: enLink('/spring/') },
          isharkflyNav(false),
        ],
        sidebar: mapSidebar(sidebar, enLink, text => enSidebarText[text] ?? text),
      },
    },
  },
  // SUMMARY.md 只用来生成侧边栏；大写开头的目录是 GitBook 早期遗留的草稿，没有被 SUMMARY.md 引用。
  srcExclude: [
    'spring/spring-framework/SUMMARY.md',
    'spring/spring-boot/SUMMARY.md',
    'spring/spring-data-jpa/SUMMARY.md',
    'spring/spring-ai/SUMMARY.md',
    'spring/spring-security/SUMMARY.md',
    'spring/spring-boot/{IV,IX,V,VI}. */**',
  ],
  cleanUrls: true,
  lastUpdated: false,
  ignoreDeadLinks: true,
  sitemap: {
    hostname: SITE_URL,
  },
  head: [
    // Google Tag Manager
    ['script', {}, `(function (w, d, s, l, i) {
        w[l] = w[l] || [];
        w[l].push({
            'gtm.start':
                new Date().getTime(), event: 'gtm.js'
        });
        var f = d.getElementsByTagName(s)[0],
            j = d.createElement(s), dl = l != 'dataLayer' ? '&l=' + l : '';
        j.async = true;
        j.src =
            'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
        f.parentNode.insertBefore(j, f);
    })(window, document, 'script', 'dataLayer', 'GTM-W3NL9V');`],
    // End Google Tag Manager
    // Matomo Tag Manager
    ['script', {}, `var _mtm = window._mtm = window._mtm || [];
    _mtm.push({'mtm.startTime': (new Date().getTime()), 'event': 'mtm.Start'});
    (function() {
      var d=document, g=d.createElement('script'), s=d.getElementsByTagName('script')[0];
      g.async=true; g.src='https://analytics.sharkdat.com/js/container_yMtZdGlf.js'; s.parentNode.insertBefore(g,s);
    })();`],
    // End Matomo Tag Manager
    // Google AdSense
    ['script', {
      async: '',
      src: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4797644559430915',
      crossorigin: 'anonymous',
    }],
  ],
  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
    // Spring Boot 文档里 Gradle 脚本标为 gradle，MANIFEST.MF 标为 manifest。
    languageAlias: { gradle: 'groovy', manifest: 'properties' },
    // 与默认的 slugify 相同，只是保留点号：Spring Boot 文档的锚点形如 features.logging.log-levels，
    // 默认规则会把链接里的点号换成连字符，导致跳转不到对应的小节。
    anchor: { slugify: slugifyKeepingDots },
  },
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    search: {
      provider: 'local',
      options: {
        locales: {
          root: { translations: zhSearchText },
        },
      },
    },
    socialLinks: [
      { icon: 'git', link: `${REPO_URL}.git` },
    ],
    editLink: undefined,
    languageSwitcher: {
      enPrefix: EN_PREFIX,
      pages: pagesByLanguage,
    },
  } as DefaultTheme.Config,
  vite: {
    build: { chunkSizeWarningLimit: 4096 },
    resolve: {
      // 用自定义的语言切换组件替换默认主题的翻译菜单（与 Angular-iSharkFly-Com 一致）：
      // 对应语言没有当前页面时跳到该语言首页，而不是 404。
      alias: [
        {
          find: /^.*\/VPNavBarTranslations\.vue$/,
          replacement: fileURLToPath(new URL('./theme/components/NavBarLanguageSwitcher.vue', import.meta.url)),
        },
        {
          find: /^.*\/VPNavScreenTranslations\.vue$/,
          replacement: fileURLToPath(new URL('./theme/components/NavScreenLanguageSwitcher.vue', import.meta.url)),
        },
      ],
    },
  },
});
