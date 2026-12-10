// 将 Spring Data JPA 仓库中的参考文档（Antora / AsciiDoc）转换为本站的 VitePress 页面。
//
// 用法：
//   node scripts/spring-data-jpa-docs/sync.mjs <spring-data-jpa 目录> <spring-data-commons 目录> <spring-data-build 目录>
//
// 三个目录都检出同一个版本的标签（例如 4.1.3）：
//   <spring-data-jpa>      https://src.sharkdat.com/iSharkFly-Open/spring-data-jpa
//                          文档源文件在 src/main/antora，版本号取自 pom.xml
//   <spring-data-commons>  https://github.com/spring-projects/spring-data-commons
//                          JPA 文档中的很多页面通过 include::{commons}@data-commons::page$... 引用这里的内容
//   <spring-data-build>    https://github.com/spring-projects/spring-data-build
//                          父 POM，提供 Spring Framework 版本、发布列车版本和各文档的网址
//
// 结果写入 docs/spring/spring-data-jpa/：页面结构与上游 Antora 模块一致，侧边栏写入 SUMMARY.md。
// 生成的页面内容为上游英文原文；本站提交的页面已在此基础上翻译为简体中文。
//
// 注意：重新运行会删除并重新生成 docs/spring/spring-data-jpa/ 下的全部页面，
// 直接在页面中做的修改（例如翻译）会被覆盖，运行前请先提交或备份。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';
import { AntoraDocs } from '../antora-docs/convert.mjs';
import { buildSummary } from '../antora-docs/nav.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, '../..');
const outDir = path.join(projectRoot, 'docs/spring/spring-data-jpa');
const [jpaDir, commonsDir, buildDir] = process.argv.slice(2);
const antoraOf = dir => path.join(dir ?? '', 'src/main/antora');
if (!jpaDir || !commonsDir || !buildDir
  || !fs.existsSync(antoraOf(jpaDir)) || !fs.existsSync(antoraOf(commonsDir)) || !fs.existsSync(path.join(buildDir, 'parent/pom.xml'))) {
  console.error('用法：node scripts/spring-data-jpa-docs/sync.mjs <spring-data-jpa 目录> <spring-data-commons 目录> <spring-data-build 目录>');
  process.exit(1);
}

// ---- Maven 属性 ------------------------------------------------------------
// 文档属性（src/main/antora/resources/antora-resources/antora.yml）在构建时由 Maven 过滤，
// 这里从 POM 中读取同样的属性。
function pomProperties(file) {
  const pom = fs.readFileSync(file, 'utf-8').replace(/<!--[\s\S]*?-->/g, '');
  const props = {};
  const block = pom.match(/<properties>([\s\S]*?)<\/properties>/);
  for (const m of (block?.[1] ?? '').matchAll(/<([\w.-]+)>([^<]*)<\/\1>/g)) props[m[1]] = m[2].trim();
  const withoutParent = pom.replace(/<parent>[\s\S]*?<\/parent>/, '').replace(/<(dependencies|dependencyManagement|build|profiles|modules)>[\s\S]*?<\/\1>/g, '');
  const version = withoutParent.match(/<version>([^<]+)<\/version>/);
  if (version) props['project.version'] = version[1].trim();
  return props;
}

const props = {
  ...pomProperties(path.join(buildDir, 'parent/pom.xml')),
  ...pomProperties(path.join(jpaDir, 'pom.xml')),
};
props['project.version'] = pomProperties(path.join(jpaDir, 'pom.xml'))['project.version'];
// spring-data-build 中由 maven-antrun-plugin 计算的属性。
const shortVersion = v => v.match(/^(\d+\.\d+)/)[1];
props['spring.short'] = shortVersion(props.spring);
props['springdata.commons.short'] = shortVersion(props['springdata.commons']);
props['springdata.commons.docs'] = props['springdata.commons'].match(/^(\d+\.\d+\.\d+)/)[1];
props['current.year'] = String(new Date().getFullYear());

const mavenValue = (value) => {
  let s = String(value);
  for (let i = 0; i < 10 && /\$\{[^}]+\}/.test(s); i++)
    s = s.replace(/\$\{([^}]+)\}/g, (m, k) => props[k] ?? m);
  return s;
};

// ---- AsciiDoc 属性 ---------------------------------------------------------
const resources = yaml.load(fs.readFileSync(path.join(antoraOf(jpaDir), 'resources/antora-resources/antora.yml'), 'utf-8'));
const attributes = {};
for (const [k, v] of Object.entries(resources.asciidoc?.attributes ?? {})) {
  if (v === false) continue;
  attributes[k] = mavenValue(v === true ? '' : v);
}
// 属性值中引用的其他属性（{springdocsurl} 等）。
for (let i = 0; i < 5; i++)
  for (const k of Object.keys(attributes))
    attributes[k] = attributes[k].replace(/\{([\w-]+)\}/g, (m, a) => attributes[a] ?? m);
// antora-playbook.yml 中的全站属性。
Object.assign(attributes, { 'hide-uri-scheme': '', 'tabs-sync-option': '' });

const version = props['project.version'];
const line = shortVersion(version);
const EXTERNAL_BASE = `https://docs.spring.io/spring-data/jpa/reference/${line}`;

const docs = new AntoraDocs({
  name: 'data-jpa',
  antoraDir: antoraOf(jpaDir),
  attributes,
  urlBase: '/spring/spring-data-jpa',
  externalBase: EXTERNAL_BASE,
  projectName: 'Spring Data JPA',
  components: {
    'data-commons': {
      antoraDir: antoraOf(commonsDir),
      url: `https://docs.spring.io/spring-data/commons/reference/${props['springdata.commons.short']}`,
      // 被引用的 Spring Data Commons 内容中，链接到 JPA 文档里没有的页面时，链接到 Commons 的文档。
      fallback: true,
    },
  },
  // javadoc: 宏默认链接到 Spring Data JPA 的 API 文档。
  javadocDefault: () => `${EXTERNAL_BASE}/api/java`,
});

// ---- 写入页面 --------------------------------------------------------------
fs.rmSync(outDir, { recursive: true, force: true });
for (const page of docs.pages) {
  const file = path.join(outDir, docs.outFile(page.module, page.rel));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, docs.convertPage(page));
}
fs.writeFileSync(path.join(outDir, 'SUMMARY.md'), buildSummary(docs));

console.log(`Spring Data JPA ${version}（Spring Data ${props.releasetrain}，Spring Data Commons ${props['springdata.commons']}）：${docs.pages.length} 个页面。`);
for (const w of docs.warnings) console.warn('警告：', w);
