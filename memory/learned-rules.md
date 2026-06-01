# 经验规则

## 2026-05-28 前端 API 与 PDF 字体

- 浏览器端 API 默认值必须优先使用同源 `/api`，不要把 `http://localhost:8000` 作为客户端默认回退；否则经 nginx 访问时会出现 CORS 问题，登录态和按钮动作都会失效。
- Docker 环境的 PDF/图片中文渲染必须显式安装并验证 CJK 字体；修改字体逻辑后至少检查 `fc-list :lang=zh`，并把导出的 PDF 渲染成 PNG 做视觉验收。
