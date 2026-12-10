// 将 Spring AI 仓库中的参考文档（Antora / AsciiDoc）转换为本站的 VitePress 页面。
//
// 用法：
//   node scripts/spring-ai-docs/sync.mjs <spring-ai 目录>
//
// <spring-ai>  https://src.sharkdat.com/iSharkFly-Open/spring-ai，检出要对齐的版本标签（例如 v2.1.0）
//              文档源文件在 spring-ai-docs/src/main/antora，版本号取自根目录的 pom.xml
//
// 结果写入 docs/spring/spring-ai/：页面结构与上游 Antora 模块一致，侧边栏写入 SUMMARY.md。
// 页面中用到的图片复制到 docs/public/spring/spring-ai/images/。
// 页面内容为上游英文原文，未翻译。
//
// 注意：重新运行会删除并重新生成 docs/spring/spring-ai/ 下的全部页面和上面的图片目录，
// 直接在页面中做的修改（例如翻译）会被覆盖，运行前请先提交或备份。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AntoraDocs } from '../antora-docs/convert.mjs';
import { buildSummary } from '../antora-docs/nav.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, '../..');
const URL_BASE = '/spring/spring-ai';
const IMAGE_BASE = `${URL_BASE}/images`;
const outDir = path.join(projectRoot, 'docs', URL_BASE);
const imageOutDir = path.join(projectRoot, 'docs/public', IMAGE_BASE);

const [aiDir] = process.argv.slice(2);
const antoraDir = path.join(aiDir ?? '', 'spring-ai-docs/src/main/antora');
if (!aiDir || !fs.existsSync(path.join(antoraDir, 'antora.yml'))) {
  console.error('用法：node scripts/spring-ai-docs/sync.mjs <spring-ai 目录>');
  process.exit(1);
}

// 项目版本：根 pom.xml 中 <parent> 之外的第一个 <version>。
const pom = fs.readFileSync(path.join(aiDir, 'pom.xml'), 'utf-8')
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<parent>[\s\S]*?<\/parent>/, '');
const version = pom.match(/<version>([^<]+)<\/version>/)[1].trim();
const line = version.match(/^(\d+\.\d+)/)[1];
const EXTERNAL_BASE = `https://docs.spring.io/spring-ai/reference/${line}`;

// 文档没有在 antora.yml 中定义 AsciiDoc 属性，这里只需要 antora-playbook.yml 中的全站属性。
const attributes = { 'hide-uri-scheme': '', 'tabs-sync-option': '', stem: 'latexmath' };

const docs = new AntoraDocs({
  name: 'ai',
  antoraDir,
  attributes,
  urlBase: URL_BASE,
  externalBase: EXTERNAL_BASE,
  projectName: 'Spring AI',
  javadocDefault: () => `https://docs.spring.io/spring-ai/docs/${version}/api`,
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
fs.rmSync(imageOutDir, { recursive: true, force: true });
for (const target of docs.images) {
  const src = path.join(antoraDir, 'modules/ROOT/images', target);
  if (!fs.existsSync(src)) {
    docs.warnings.push(`image not found: ${target}`);
    continue;
  }
  const dest = path.join(imageOutDir, target);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

console.log(`Spring AI ${version}：${docs.pages.length} 个页面，${docs.images.size} 张图片。`);
for (const w of docs.warnings) console.warn('警告：', w);
