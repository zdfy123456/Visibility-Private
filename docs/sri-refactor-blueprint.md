# SRI Refactor Blueprint

## 目标

把当前银发行程风险裁判系统收敛为一条统一的 `SRI` 交付链路：

1. 规则引擎继续负责最终裁判。
2. `SRI` 数据层负责把规则结果整理成 Dashboard、热力图、PDF 和 SaaS 指标可复用的统一结构。
3. 前端从“组件平铺 + feature 半迁移”推进到“按场景聚合”的目录组织。
4. 多租户结构继续沿用 `user_id + agency_id`，后续再扩展租户配置、套餐和模板。

## 已确认事实

- 后端已有 `application/`、`composition/`、`ports/`、`core/ownership.py`，说明 SaaS 与分层改造已经起步。
- 报告链路已支持 `json / html / pdf`，PDF 由 Pillow 直接绘制，适合继续增强咨询式交付。
- 首页 `RiskWorkbench` 已具备 Dashboard 雏形。
- 当前工作区有大量未提交改动，因此本轮只做加法式扩展，不做侵入式迁移。

## 本轮交付

- 新增 `backend/app/application/reporting/sri.py`
  - 统一生成 `sri_profile`
  - 输出按天展开的五维热力图
  - 输出管理层摘要和维度优先级
- 报告 API 透传 `sri_profile`
- 报告页增加 PDF 导出和 SRI 热力图面板
- 新增 `/dashboard` 路由复用现有工作台

## Phase 2 交付状态

- `features/dashboard/` 已从 `RiskWorkbench` 中真正拆出：`RiskWorkbench` 只保留兼容壳，Dashboard 场景逻辑进入 `frontend/src/features/dashboard/`。
- 新增 `GET /api/dashboard/summary`，按 `agency_id / user_id / admin` 所有权范围聚合机构级 SaaS 指标、风险分布、维度均值、告警和最近线路。
- PDF 模板继续沿用非品牌复制的“咨询公司风格”，新增 SRI 热力矩阵页，并支持按调用场景只生成需要的 `json/html/pdf` artifact。
- 目录重构从“半迁移”推进到“按场景聚合”：Dashboard 视图、hook、服务类型、mock 数据和测试入口已形成闭环。

## Phase 2 验证结果

- 后端目标测试：`test_dashboard_service.py`、`test_report_generator.py`、`test_sri_profile.py` 共 16 项通过。
- PDF 集成验证：`TestReportGeneration::test_report_pdf_is_valid` 通过。
- 前端工作台测试：`npm run test -- RiskWorkbench` 通过 2 项。
- 前端生产构建：`npm run build` 通过；仍保留既有非阻塞 ESLint patch warning。

## 更简单路径

先不改数据库，不拆现有规则引擎，不重排所有目录。

先把 `SRI` 做成“统一报表数据层”，再用它反向驱动：

1. Dashboard
2. 咨询式 PDF
3. SaaS 多租户视图
4. 后续目录重构

## 系统分层图

```mermaid
flowchart LR
    A["Upload / Input"] --> B["LLM Extractor"]
    B --> C["Rule Engine"]
    C --> D["SRI Reporting Layer"]
    D --> E["Dashboard"]
    D --> F["HTML / PDF Report"]
    D --> G["SaaS Tenant Metrics"]

    H["Auth + Ownership"] --> D
    I["Agency / User Scope"] --> D
```

## 目标目录形态

```text
silver-travel-risk/
  backend/app/
    application/
      assessment/
      reporting/
        sri.py
    engine/
    api/
    ports/
    composition/
  frontend/src/
    app/
      dashboard/
      assess/
      report/
    features/
      assessment/
      report/
      dashboard/    # 下一阶段补齐
    services/
    lib/
```

## 下一阶段建议

### Phase 2

- 为 `sri_profile` 增加机构维度对比和基线分层
- 接入真实整改留痕后，把整改闭环率和复测通过率从占位推断升级为数据库事实
- 为 Dashboard 增加更细的角色权限展示策略和模板配置入口

### Phase 3

- SaaS 化：租户配置、模板、角色、套餐、品牌化报告
- 数据层：机构基线、线路画像、整改留痕、报告版本
- PDF：封面、热力矩阵、对标页、机构专属模板

## 人工确认门

以下内容在进入下一阶段前需要人工确认：

1. 是否接受以 `SRI` 作为统一数据层命名和主抽象。
2. Dashboard 是否以现有 `RiskWorkbench` 为基底逐步演进，而不是重做一个独立前端。
3. SaaS 多租户是否沿用当前 `agency_id` 方案继续演进。
4. “PwC 风格”是否接受为“咨询公司风格、非品牌复制”的交付表达。

## 验证目标

- 后端：`sri_profile` 可从现有报告链路稳定生成。
- 前端：报告页能展示热力图并可导出 PDF。
- 架构：未修改数据库 schema，未改变规则引擎裁判结果。
