# 项目观察

## 2026-05-28 Phase 2 Dashboard 与 SRI

- `sri_profile` 适合继续作为运行时报表层扩展点；机构维度对比可以通过可选 `agency_context` 注入，避免让单份报告强依赖 Dashboard 数据库查询。
- Dashboard 的整改闭环率和复测通过率已经改为读取 `remediation_records` 数据库事实；空表时应明确返回 `database_empty`，不能再用占位推断。
- 角色权限展示应由后端 `view_strategy` 输出，前端只负责渲染可见权限、隐藏区块和模板入口，避免前后端各自猜测角色语义。
- `npx tsc --noEmit` 当前仍受既有 `MobileNav.test.tsx` 与 `report.service.test.ts` 类型问题阻塞；本轮只验证了 Dashboard 目标测试和后端目标测试。

## 2026-05-28 Playwright 真实路线回归

- Docker 后端不是热重载；源码已包含 `/api/dashboard/summary` 时容器仍返回 404，重启 backend 后变为受鉴权保护的 401/登录后 200。真实路线验证前需要确认容器加载的是当前源码。
- SILVERSHIELD 报告层必须把可选数值字段 `None` 归一化后再参与比较；真实上传路线中 `max_consecutive_active_days=None` 会在 report step 触发 `NoneType` 与 `int` 比较 500。
- 当前报告页 H1 是 `SILVERSHIELD™ Senior Travel Risk Intelligence System`，行程名是正文支撑信息；Playwright mock 测试应按企业报告结构断言，而不是旧版“行程名为 heading”。

## 2026-05-28 PDF 导出与字体

- 通过 nginx 访问 `http://localhost` 时，浏览器 API 默认值必须是 `/api`；回退到 `http://localhost:8000` 会产生 CORS preflight 失败，表现为 AuthGate 不能恢复登录态以及按钮点击无后续反馈。
- Docker backend 的 Pillow PDF 渲染依赖容器内字体，不会自动继承 Windows 字体；未安装 CJK 字体时中文报告可能不可读。当前镜像通过 `fonts-noto-cjk` 和 Linux Noto CJK 字体候选解决。
- PDF 可读性验证不应只检查 `%PDF` bytes；本地可用 `pypdfium2` 把导出的 PDF 首屏渲染成 PNG，再用截图确认中文是否实际可见。
