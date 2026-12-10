// 将 Spring Framework 仓库中的参考文档（Antora / AsciiDoc）转换为本站的 VitePress 页面。
//
// 用法：
//   node scripts/spring-framework-docs/sync.mjs <spring-framework 目录>
//
// <spring-framework>  https://src.sharkdat.com/iSharkFly-Open/spring-framework，检出要对齐的版本标签
//                     （例如 v7.0.11，与 Spring Boot 4.1.3 使用的版本一致）
//                     文档源文件在 framework-docs，版本号取自根目录的 gradle.properties
//
// 结果写入 docs/spring/spring-framework/：页面结构与上游 Antora 模块一致，侧边栏写入 SUMMARY.md。
// 页面中用到的图片复制到 docs/public/spring/spring-framework/images/。
// 页面内容为上游英文原文，未翻译。
//
// 注意：重新运行会删除并重新生成 docs/spring/spring-framework/ 下的全部页面和上面的图片目录，
// 直接在页面中做的修改（例如翻译）会被覆盖，运行前请先提交或备份。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';
import { AntoraDocs } from '../antora-docs/convert.mjs';
import { buildSummary } from '../antora-docs/nav.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, '../..');
const URL_BASE = '/spring/spring-framework';
const IMAGE_BASE = `${URL_BASE}/images`;
const outDir = path.join(projectRoot, 'docs', URL_BASE);
const imageOutDir = path.join(projectRoot, 'docs/public', IMAGE_BASE);

const [repoDir] = process.argv.slice(2);
const antoraDir = path.join(repoDir ?? '', 'framework-docs');
if (!repoDir || !fs.existsSync(path.join(antoraDir, 'antora.yml'))) {
  console.error('用法：node scripts/spring-framework-docs/sync.mjs <spring-framework 目录>');
  process.exit(1);
}

const version = fs.readFileSync(path.join(repoDir, 'gradle.properties'), 'utf-8').match(/^version=(.+)$/m)[1].trim();
const line = version.match(/^(\d+\.\d+)/)[1];
const EXTERNAL_BASE = `https://docs.spring.io/spring-framework/reference/${line}`;

// ---- AsciiDoc 属性 ---------------------------------------------------------
// antora.yml 中的属性，以及构建时由 generateAntoraResources 生成的 spring-version。
const component = yaml.load(fs.readFileSync(path.join(antoraDir, 'antora.yml'), 'utf-8'));
const attributes = { 'spring-version': version };
for (const [k, v] of Object.entries(component.asciidoc?.attributes ?? {})) {
  if (v === false || k === 'attribute-missing') continue;
  attributes[k] = v === true ? '' : String(v);
}
for (let i = 0; i < 5; i++)
  for (const k of Object.keys(attributes))
    attributes[k] = attributes[k].replace(/\{([\w-]+)\}/g, (m, a) => attributes[a] ?? m);
// antora-playbook.yml 中的全站属性。
Object.assign(attributes, { 'hide-uri-scheme': '', 'tabs-sync-option': '' });

// include-code:: 的示例代码：包名为页面所在目录加上所在章节的 id（都去掉“-”，id 中的“.”是包的分隔符），
// 例如 web/webmvc/mvc-controller/ann-requestmapping.adoc 中的 mvc-ann-requestmapping-registration 章节
// 对应 org.springframework.docs.web.webmvc.mvccontroller.mvcannrequestmappingregistration。
const main = path.join(antoraDir, 'src/main');
const includeCode = {
  java: path.join(main, 'java'),
  kotlin: path.join(main, 'kotlin'),
  xml: path.join(main, 'resources'),
  basePackage: 'org.springframework.docs',
  packageOf: (id, page) => {
    const dir = path.posix.dirname(page.rel).split('/').filter(s => s && s !== '.').map(s => s.replace(/-/g, ''));
    return [...dir, id.replace(/-/g, '').replace(/\./g, '/')].join('/');
  },
};

const docs = new AntoraDocs({
  name: 'framework',
  antoraDir,
  attributes,
  urlBase: URL_BASE,
  externalBase: EXTERNAL_BASE,
  projectName: 'Spring Framework',
  includeCode,
  javadocDefault: () => `https://docs.spring.io/spring-framework/docs/${version}/javadoc-api`,
  imageUrl: target => `${IMAGE_BASE}/${target}`,
});

// ---- 写入页面 --------------------------------------------------------------
fs.rmSync(outDir, { recursive: true, force: true });
for (const page of docs.pages) {
  const file = path.join(outDir, docs.outFile(page.module, page.rel));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, docs.convertPage(page));
}
fs.writeFileSync(path.join(outDir, 'SUMMARY.md'), buildSummary(docs));

// ---- 复制图片 --------------------------------------------------------------
// Antora 的图片可以放在 images/ 或 assets/images/ 中，Spring Framework 使用后者。
fs.rmSync(imageOutDir, { recursive: true, force: true });
for (const target of docs.images) {
  const src = ['images', 'assets/images'].map(d => path.join(antoraDir, 'modules/ROOT', d, target)).find(f => fs.existsSync(f));
  if (!src) {
    docs.warnings.push(`image not found: ${target}`);
    continue;
  }
  const dest = path.join(imageOutDir, target);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

console.log(`Spring Framework ${version}：${docs.pages.length} 个页面，${docs.images.size} 张图片。`);
for (const w of docs.warnings) console.warn('警告：', w);
