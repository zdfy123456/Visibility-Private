# P3 截图说明页

截图目录：

```text
delivery/screenshots/
```

截图生成阶段：P2 生产模式截图归档。

当前截图基于真实 ID：

```text
5ee4f6eb-3ff1-44e9-85d8-418e3064f612
```

注意：截图是封版演示材料，不等同于当前实时服务状态。实时验收应重新运行服务并通过真实上传流程生成新的真实 ID。

## 1. 每张截图对应哪个页面

| 截图 | 页面 | 说明 |
| --- | --- | --- |
| `01-home-desktop.png` | `/` | 首页和工作台入口，展示产品主界面和风险评估入口。 |
| `02-assess-real-id-desktop.png` | `/assess/[真实ID]` | 真实 ID 风险评估页面，展示评分、等级和解释。 |
| `03-report-real-id-desktop.png` | `/report/[真实ID]` | 真实 ID 报告页面，展示交付报告视图。 |
| `04-agent-real-id-desktop.png` | `/agent/[真实ID]` | Agent 轨迹页面，展示处理过程和可追踪性。 |
| `05-government-desktop.png` | `/government` | 政府治理场景页面。 |
| `06-benchmark-desktop.png` | `/benchmark` | Benchmark 国家/目的地对标页面。 |
| `07-insurance-desktop.png` | `/insurance` | 保险风险暴露和场景页面。 |

## 2. 每张截图适合放在哪种材料里

| 截图 | 适合材料 |
| --- | --- |
| `01-home-desktop.png` | 产品介绍、融资路演、客户提案首页、系统入口说明。 |
| `02-assess-real-id-desktop.png` | 风险模型说明、旅行社方案、保险风控材料、验收报告。 |
| `03-report-real-id-desktop.png` | 交付报告样例、客户沟通材料、咨询报告包装、投资人材料。 |
| `04-agent-real-id-desktop.png` | 技术可信度说明、可解释流程、审计与过程追踪材料。 |
| `05-government-desktop.png` | 政府汇报、银发经济方案、文旅安全治理材料。 |
| `06-benchmark-desktop.png` | 白皮书、市场研究、政府政策报告、保险产品设计材料。 |
| `07-insurance-desktop.png` | 保险客户提案、风险分层方案、产品设计辅助材料。 |

## 3. 首页截图用途

用途：

- 说明系统不是单页 demo，而是有完整工作台入口。
- 展示上传、评估、报告和场景入口的产品形态。
- 适合作为提案封面后的第一张产品截图。

不适合：

- 不适合作为风险模型细节证明。
- 不适合作为生产环境健康状态证明。

## 4. assess 页面截图用途

用途：

- 展示真实 ID 页面可访问。
- 展示风险评分、风险等级和维度解释。
- 支持说明规则引擎裁判和可解释性。

不适合：

- 不应把截图中的分数解释为所有线路通用结论。
- 不应替代正式模型说明和规则文档。

## 5. report 页面截图用途

用途：

- 展示系统的交付报告能力。
- 适合用于客户提案、咨询服务包装、验收材料。
- 说明系统输出不是一句 AI 建议，而是可交付材料。

不适合：

- 不应宣称报告替代法律意见、医疗建议或保险核保。

## 6. agent 页面截图用途

用途：

- 展示系统处理过程透明。
- 说明 Agent 流程可追踪、可排查、可审计。
- 适合技术评审和企业客户可信度说明。

不适合：

- 不应把 Agent 轨迹说成完全自治决策。
- 不应说 Agent 替代规则引擎最终裁判。

## 7. government 页面截图用途

用途：

- 展示政府治理场景。
- 适合文旅、民政、卫健、应急、老龄办客户材料。
- 支持银发经济、老龄友好城市和文旅安全治理方案包装。

不适合：

- 如政策法规表仍为 mock data，不应作为正式法规依据。
- 不应宣称系统替代政府监管或行政判断。

## 8. benchmark 页面截图用途

用途：

- 展示新加坡、日本等目的地或市场的横向比较能力。
- 适合白皮书、年度报告、市场研究、保险产品设计材料。
- 说明系统可从单条线路扩展到区域和目的地研究。

不适合：

- 如使用 mock data，不应作为权威排名。
- 不应脱离指标口径解释比较结果。

## 9. insurance 页面截图用途

用途：

- 展示保险风险暴露、分层和案例化说明。
- 适合旅行险、医疗险、意外险、长者保障场景提案。
- 支持讲解风险评估辅助和报告生成能力。

不适合：

- 不应宣称替代精算、核保、理赔或法律合规。

## 10. 适合政府客户的截图

优先使用：

- `05-government-desktop.png`
- `06-benchmark-desktop.png`
- `03-report-real-id-desktop.png`
- `02-assess-real-id-desktop.png`

辅助使用：

- `01-home-desktop.png`
- `04-agent-real-id-desktop.png`

## 11. 适合保险客户的截图

优先使用：

- `07-insurance-desktop.png`
- `02-assess-real-id-desktop.png`
- `03-report-real-id-desktop.png`
- `06-benchmark-desktop.png`

辅助使用：

- `04-agent-real-id-desktop.png`
- `01-home-desktop.png`

## 12. 适合投资人的截图

优先使用：

- `01-home-desktop.png`
- `03-report-real-id-desktop.png`
- `05-government-desktop.png`
- `06-benchmark-desktop.png`
- `07-insurance-desktop.png`

辅助使用：

- `02-assess-real-id-desktop.png`
- `04-agent-real-id-desktop.png`

投资人材料建议顺序：

```text
首页 -> 报告 -> 政府 -> Benchmark -> 保险 -> assess -> agent
```
