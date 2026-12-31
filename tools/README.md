# tools

`README.md` 与 `assets/*.svg` 全部由代码生成，不手写。

```bash
node tools/codex/build.mjs       # 生成 assets/ 与 README.md（两遍：先排版，再按用到的字形刷新缓存）
node tools/codex/metrics.mjs     # 拉取 GitHub 数据，重画观测记录图版（.github/workflows/metrics.yml 每日自动跑）
node tools/preview.mjs           # 走 GitHub Markdown API 渲染并截图到 .preview/
node tools/shot-mobile.mjs       # 390px 视口截图
node tools/verify-live.mjs       # 打开线上主页，检查图片/变体/动效
```

- 改文案、项目清单：`tools/codex/content.mjs`
- 改视觉：`tools/codex/ink.mjs`（墨线基元、纸面、边框、印章）、`tools/codex/plates/*`（各图版）
- 字体：SVG 图片无法加载字体，所以文字由 `tools/codex/glyphs.json` 里的字形轮廓排出；
  放入 `tools/codex/fonts/`（Noto Serif SC / Instrument Serif / Ma Shan Zheng / JetBrains Mono，OFL）并 `npm i fontkit` 后，构建会自动补齐缺失字形；没有字体时构建照常跑，只是不会刷新字形
- 依赖：Node 22+（Node 20 需 `--experimental-websocket`）、已登录的 `gh`、本机 Chrome/Edge
