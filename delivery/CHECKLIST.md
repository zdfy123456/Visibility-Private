# P2 交付检查清单

## P0 核心链路

- [x] 数据库链路恢复。
- [x] `/health` 返回 200。
- [x] `/ready` 返回 `redis: ok`、`postgres: ok`。
- [x] 注册接口通过。
- [x] 上传/评估接口通过。
- [x] 真实 ID 页面首访和刷新通过。
- [x] 未发现 404、500、runtime crash、hydration error。

## P1 封版内容

- [x] 环境样例已更新。
- [x] README 已更新。
- [x] CORS 默认 allowlist 包含 `localhost:3000` 和 `127.0.0.1:3000`。
- [x] 未修改业务模型、规则引擎、数据库 schema 或新增业务功能。

## P2 部署验证

- [x] 后端启动成功。
- [x] 前端 production build 成功。
- [x] `/health` 返回 200。
- [x] `/ready` 返回 `postgres: ok`、`redis: ok`。
- [x] 注册成功。
- [x] 上传评估成功。
- [x] 重新生成新的真实 ID：`5ee4f6eb-3ff1-44e9-85d8-418e3064f612`。
- [x] `/assess/[真实ID]` 首访和刷新返回 200。
- [x] `/report/[真实ID]` 首访和刷新返回 200。
- [x] `/agent/[真实ID]` 首访和刷新返回 200。
- [x] 生产模式截图已归档。
- [x] 未发现 404。
- [x] 未发现 500。
- [x] 未发现 hydration error。
- [x] 未发现 runtime crash。

## 部署前注意事项

- [ ] 目标环境已填入有效 DashScope/Qwen key。
- [ ] 目标环境已填入强 JWT secret 和加密密钥。
- [ ] 目标环境 CORS allowlist 已替换为真实域名。
- [ ] 目标环境数据库和 Redis 地址已确认。
- [ ] 生产访问域名和 HTTPS 证书已确认。
