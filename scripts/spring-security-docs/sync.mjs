// 将 Spring Security 仓库中的参考文档（Antora / AsciiDoc）转换为本站的 VitePress 页面。
//
// 用法：
//   node scripts/spring-security-docs/sync.mjs <spring-security 目录>
//
// <spring-security>  https://src.sharkdat.com/iSharkFly-Docs/spring-security，检出要对齐的版本标签
//                    （例如 7.1.3，与 Spring Boot 4.1.3 使用的版本一致）
//                    文档源文件在 docs，版本号取自根目录的 gradle.properties
//
// 结果写入 docs/spring/spring-security/：页面结构与上游 Antora 模块一致，侧边栏写入 SUMMARY.md。
// 页面中用到的图片复制到 docs/public/spring/spring-security/images/。
// 页面内容为上游英文原文，未翻译。
//
// 注意：重新运行会删除并重新生成 docs/spring/spring-security/ 下的全部页面和上面的图片目录，
// 直接在页面中做的修改（例如翻译）会被覆盖，运行前请先提交或备份。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';
import { AntoraDocs } from '../antora-docs/convert.mjs';
import { buildSummary } from '../antora-docs/nav.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, '../..');
const URL_BASE = '/spring/spring-security';
const IMAGE_BASE = `${URL_BASE}/images`;
const outDir = path.join(projectRoot, 'docs', URL_BASE);
const imageOutDir = path.join(projectRoot, 'docs/public', IMAGE_BASE);

const [repoDir] = process.argv.slice(2);
const antoraDir = path.join(repoDir ?? '', 'docs');
if (!repoDir || !fs.existsSync(path.join(antoraDir, 'antora.yml'))) {
  console.error('用法：node scripts/spring-security-docs/sync.mjs <spring-security 目录>');
  process.exit(1);
}

const gradleProps = fs.readFileSync(path.join(repoDir, 'gradle.properties'), 'utf-8');
const prop = name => gradleProps.match(new RegExp(`^${name}=(.+)$`, 'm'))?.[1].trim();
const version = prop('version');
const line = version.match(/^(\d+\.\d+)/)[1];
const EXTERNAL_BASE = `https://docs.spring.io/spring-security/reference/${line}`;

// 依赖版本取自 gradle/libs.versions.toml，构建时用于生成 API 和参考文档的链接。
const libs = fs.readFileSync(path.join(repoDir, 'gradle/libs.versions.toml'), 'utf-8');
const frameworkVersion = libs.match(/^spring-framework\s*=\s*"([^"]+)"/m)[1];
const unboundidVersion = libs.match(/unboundid-ldapsdk:([^"]+)"/)?.[1];
// gradle.properties 中的 springBootVersion 是快照版本（例如 4.1.0-SNAPSHOT），链接改为对应的正式版本。
const bootVersion = prop('springBootVersion').replace(/-SNAPSHOT$/, '');
const samplesBranch = prop('samplesBranch') ?? 'main';

// ---- AsciiDoc 属性 ---------------------------------------------------------
// antora.yml 中的属性，以及构建时由 generateAntoraResources 生成的属性（spring-security-docs.gradle）。
const docsUrl = `https://docs.spring.io/spring-security/site/docs/${version}`;
const component = yaml.load(fs.readFileSync(path.join(antoraDir, 'antora.yml'), 'utf-8'));
const attributes = {
  'gh-tag': version,
  'gh-url': `https://github.com/spring-projects/spring-security/tree/${version}`,
  'gh-samples-url': `https://github.com/spring-projects/spring-security-samples/tree/${samplesBranch}`,
  'security-api-url': `${docsUrl}/api/`,
  'security-reference-url': `${docsUrl}/reference/html5/`,
  'spring-framework-api-url': `https://docs.spring.io/spring-framework/docs/${frameworkVersion}/javadoc-api/`,
  'spring-framework-reference-url': `https://docs.spring.io/spring-framework/reference/${frameworkVersion}/`,
  'spring-boot-api-url': `https://docs.spring.io/spring-boot/${bootVersion}/api/java/`,
  'spring-boot-reference-url': `https://docs.spring.io/spring-boot/${bootVersion}/`,
  'spring-security-version': version,
  'spring-core-version': frameworkVersion,
  'gh-old-samples-url': 'https://github.com/spring-projects/spring-security/tree/5.4.x/samples',
};
if (unboundidVersion) attributes['unboundid-ldapsdk-version'] = unboundidVersion;
for (const [k, v] of Object.entries(component.asciidoc?.attributes ?? {})) {
  if (v === false || k === 'attribute-missing' || k in attributes) continue;
  attributes[k] = v === true ? '' : String(v);
}
for (let i = 0; i < 5; i++)
  for (const k of Object.keys(attributes))
    attributes[k] = attributes[k].replace(/\{([\w-]+)\}/g, (m, a) => attributes[a] ?? m);
// antora-playbook.yml 中的全站属性。
Object.assign(attributes, { 'hide-uri-scheme': '', 'tabs-sync-option': '' });

// examples/docs-src 在上游是指向 docs/src 的符号链接，Windows 上检出后只是一个文本文件。
const exampleFile = ({ path: p }) => {
  const m = p.match(/^docs-src\/(.+)$/);
  return m ? path.join(antoraDir, 'src', m[1]) : null;
};

// include-code:: 的示例代码：包名为页面所在目录加上所在章节的 id（都去掉“-”），
// 例如 features/authentication/password-storage.adoc 中的 authentication-password-storage-dpe 章节
// 对应 org.springframework.security.docs.features.authentication.authenticationpasswordstoragedpe。
// Java 和 Kotlin 示例的基础包不同，所以根目录直接指向各自的基础包。
const test = path.join(antoraDir, 'src/test');
const includeCode = {
  java: path.join(test, 'java/org/springframework/security/docs'),
  kotlin: path.join(test, 'kotlin/org/springframework/security/kt/docs'),
  xml: path.join(test, 'resources/org/springframework/security/docs'),
  basePackage: '',
  packageOf: (id, page) => {
    const dir = path.posix.dirname(page.rel).split('/').filter(s => s && s !== '.').map(s => s.replace(/-/g, ''));
    return [...dir, id.replace(/-/g, '').replace(/\./g, '/')].join('/');
  },
};

const docs = new AntoraDocs({
  name: 'security',
  antoraDir,
  attributes,
  urlBase: URL_BASE,
  externalBase: EXTERNAL_BASE,
  projectName: 'Spring Security',
  exampleFile,
  includeCode,
  javadocDefault: () => `${docsUrl}/api`,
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
// Antora 的图片可以放在 images/ 或 assets/images/ 中，Spring Security 使用后者。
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

console.log(`Spring Security ${version}：${docs.pages.length} 个页面，${docs.images.size} 张图片。`);
for (const w of docs.warnings) console.warn('警告：', w);
