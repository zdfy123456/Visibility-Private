# P3 演示风险控制

## 1. 演示前检查清单

演示前至少检查：

- 后端服务可访问：`http://127.0.0.1:8000/health`
- Ready 可访问：`http://127.0.0.1:8000/ready`
- 前端服务可访问：`http://localhost:3000`
- Postgres 正常。
- Redis 正常。
- 前端构建已通过。
- 当前数据库中有可用真实 ID，或已准备重新上传生成。
- `delivery/screenshots/` 可打开。
- `delivery/SMOKE_TEST_REPORT.md` 和 `delivery/ENVIRONMENT.md` 可作为备用材料。

## 2. 环境变量检查

后端重点检查：

- `DATABASE_URL`
- `REDIS_URL`
- `JWT_SECRET`
- `DASHSCOPE_API_KEY` 或项目当前使用的 LLM key 变量
- `CORS_ORIGINS`

前端重点检查：

- `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api`

注意：

- 真实密钥不得写入仓库。
- 生产 `.env.production` 不应提交。
- 本地演示和 Docker 容器内服务地址可能不同。

## 3. Postgres/Redis 检查

推荐检查：

```powershell
cd G:\银发AI项目\silver-travel-risk
rtk docker compose ps postgres redis
```

如 Redis 因网络失效无法启动，可优先重建 Redis 容器：

```powershell
rtk docker compose up -d --force-recreate redis
```

不要为了修 Redis 直接清空 Postgres 数据卷，除非用户明确要求。

## 4. LLM key 检查

LLM key 用于结构化提取和增强分析。

检查原则：

- 只确认变量是否存在，不在屏幕或文档中展示真实 key。
- 若 key 缺失、额度不足或网络异常，切换到截图和已生成报告演示。
- 讲解时强调：LLM 不是最终裁判，规则引擎负责风险判定。

## 5. 真实 ID 重新生成步骤

当旧 ID 失效时：

1. 打开 `http://localhost:3000`。
2. 登录或注册新账号。
3. 上传行程文本或文件。
4. 等待评估完成。
5. 从页面跳转或接口返回中获取新的真实 ID。
6. 分别访问：

```text
/assess/[真实ID]
/report/[真实ID]
/agent/[真实ID]
```

7. 如需更新演示材料，将新的 ID 记录到当轮冒烟报告或演示备注中。

## 6. 页面访问顺序

推荐顺序：

```text
/
上传/评估流程
/assess/[真实ID]
/report/[真实ID]
/agent/[真实ID]
/government
/benchmark
/insurance
delivery/screenshots
delivery/SMOKE_TEST_REPORT.md
delivery/ENVIRONMENT.md
```

如果客户时间很短：

```text
/
/report/[真实ID]
/government 或 /insurance
delivery/screenshots
```

## 7. 如果上传失败怎么办

处理顺序：

1. 不现场长时间排障。
2. 切换到已归档截图。
3. 展示 `delivery/SMOKE_TEST_REPORT.md` 中 P2 验证结果。
4. 说明上传依赖后端、数据库、Redis、LLM key 和网络。
5. 会后按检查清单排查。

备用话术：

> 上传链路依赖实时后端、数据库、Redis 和 LLM key。我们先用已归档的真实评估截图和冒烟报告演示完整闭环，避免现场排障影响业务沟通。

## 8. 如果真实 ID 失效怎么办

原因：

- 换库。
- 清库。
- 重新初始化数据库。
- 使用了旧环境生成的 ID。

处理：

- 重新注册/登录。
- 重新上传生成真实 ID。
- 更新演示路径。

备用话术：

> 真实 ID 对应当前数据库中的记录。换库或清库后旧 ID 失效是正常现象，不代表页面或业务链路失败。

## 9. 如果 401 出现如何解释

401 表示认证失败或 token 失效。

处理：

- 重新登录。
- 重新注册。
- 清理过期 token 后再访问。

备用话术：

> 系统包含认证边界。401 说明当前浏览器会话没有有效登录态，重新登录后即可继续，不代表风险评估链路失败。

## 10. 如果 demo ID 404 如何解释

404 可能是因为静态 demo ID 不存在于当前数据库。

备用话术：

> 静态 demo ID 的 404 不作为失败项。真实验收必须基于当前数据库重新上传生成的真实 ID。

## 11. 如果 LLM 失败如何切换到截图演示

切换路径：

1. 打开 `delivery/screenshots/`。
2. 展示 `02-assess-real-id-desktop.png`。
3. 展示 `03-report-real-id-desktop.png`。
4. 根据客户类型展示政府、Benchmark 或保险截图。
5. 打开 `delivery/SMOKE_TEST_REPORT.md` 说明 P2 验证结果。

备用话术：

> LLM 依赖 key、额度和网络。当前演示包已保留真实链路截图和冒烟报告，我们先展示业务结果，生产环境通过正式密钥和运维配置保障稳定性。

## 12. 如果网络失败如何用截图归档演示

离线演示顺序：

```text
SCREENSHOT_INDEX.md
01-home-desktop.png
02-assess-real-id-desktop.png
03-report-real-id-desktop.png
05-government-desktop.png 或 07-insurance-desktop.png
06-benchmark-desktop.png
SMOKE_TEST_REPORT.md
ENVIRONMENT.md
```

说明：

- 截图证明 P2 时点的页面形态。
- 冒烟报告证明 P2 时点的验证结果。
- 环境说明证明部署边界和复现条件。

## 13. 演示时不要承诺的内容

不要承诺：

- 替代法律意见。
- 替代保险核保。
- 替代精算。
- 替代理赔结论。
- 替代政府监管。
- 替代医疗建议。
- 所有政策法规已经正式复核。
- 所有 Benchmark 数据已经来自真实年度指标库。
- 旧真实 ID 永久有效。

## 14. 演示时要强调的内容

要强调：

- 系统是辅助决策工具。
- 规则引擎是最终风险裁判。
- LLM 用于结构化提取和增强表达。
- 风险解释可复核。
- 报告可交付。
- 截图和冒烟报告可归档。
- 生产环境需要真实密钥和正式环境变量。
- 政府、保险、旅行社和养老机构可以在不同场景下复用同一评估底座。
