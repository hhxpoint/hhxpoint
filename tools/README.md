# tools

`README.md` 与 `assets/*.svg` 全部由脚本生成，不手写。

```bash
node --experimental-websocket tools/build.mjs      # 生成 assets/ 与 README.md
node --experimental-websocket tools/preview.mjs    # 走 GitHub Markdown API 渲染，截图到 .preview/
node --experimental-websocket tools/shot-mobile.mjs # 390px 视口截图，检查移动端变体
node --experimental-websocket tools/verify-live.mjs # 打开线上主页，检查图片/主题/动效
```

- 改文案、项目清单、精选卡片：`tools/content.mjs`
- 改视觉：`tools/build.mjs`（主题色在 `T`，封面插画在 `cover*`，动效全部是 SMIL）
- 文字宽度由无头 Chrome 实测，取不到浏览器时退回估算值
- 依赖：Node 22+（Node 20 需 `--experimental-websocket`）、已登录的 `gh`、本机 Chrome/Edge
