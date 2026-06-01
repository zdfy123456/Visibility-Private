# 纠错记录

## 2026-05-28 PDF 导出按钮与中文字体

- 用户反馈：生成的 PDF 报告字看不见，点击导出按钮没有反应。
- 复现事实：浏览器端默认 API 地址回退到 `http://localhost:8000`，从 `http://localhost` 页面请求 `/api/auth/me` 触发 CORS preflight 失败；Docker backend 容器没有 CJK 字体，Pillow PDF 渲染会回退到默认字体。
- 修复：前端 API 默认改为同源 `/api`；报告导出按钮增加生成中状态、失败 toast 和延迟释放下载 URL；backend Docker 安装 `fonts-noto-cjk`，PDF 字体候选增加 Linux Noto CJK 路径。
- 验证：真实 Playwright 路线完成注册、文字输入、评估、报告页导出 PDF；导出文件保存为 `outputs/verification-ui-export-final.pdf`，并用 `pypdfium2` 渲染首屏 `outputs/verification-ui-export-final-page1.png`，中文可见。
