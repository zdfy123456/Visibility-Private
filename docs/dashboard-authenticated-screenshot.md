# Dashboard 真实登录截图流程

目标：客户演示前必须使用真实登录态验证 `/dashboard`，不得通过伪造 AuthGate、硬编码 token 或手工写入 localStorage 截图。

## 启动顺序

1. 启动 Postgres、Redis、后端和前端。
2. 确认前端访问地址为 `http://localhost:3000`。
3. 确认后端 `/api/auth/register`、`/api/auth/login`、`/api/auth/me` 可用。

## 登录流程

1. 打开 `http://localhost:3000/dashboard`。
2. 若已有客户演示账号，使用真实账号登录。
3. 若本地无测试账号，可使用页面上的“注册”入口创建临时演示账号。
4. 登录后确认页面顶部显示已启用受保护访问，并展示企业风险管理 Dashboard。

## 截图归档

- 推荐视口：`1440 × 1000`。
- 推荐路径：`delivery/screenshots/dashboard-authenticated-first-screen.png`。
- 截图后在 `docs/client-demo-checklist.md` 或交付记录中填写账号来源、截图时间、演示 ID 和数据状态。

## 禁止动作

- 不得手工写入 `silver_travel_auth_token` 或 `silver_travel_auth_user`。
- 不得修改 `AuthGate` 绕过认证。
- 不得把未登录截图作为 Dashboard 首屏验收图。
