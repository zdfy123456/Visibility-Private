# Benchmark 年度指标库结构

入口文件：

- `silver-travel-risk/frontend/src/data/benchmark-sources.ts`

当前 Benchmark 数据仍为 mock/internal demo 结构，未接入真实年度指标库。未接入真实来源时，`source_url` 保持为空，并通过 `pending_source_url` 显示替换路径。

## 最小字段

- `country_or_region`
- `year`
- `metric_key`
- `metric_name`
- `metric_value`
- `unit`
- `source_name`
- `source_url`
- `pending_source_url`
- `source_publication_date`
- `methodology_note`
- `update_frequency`
- `data_status`
- `last_reviewed_at`
- `reviewer`
- `verification_status`

## 使用边界

当前数据仅用于受控商业演示和方案共创，不是官方排名、主权评级、保险核保结论或政府监管判断。正式交付前需替换为政府统计、国际组织、行业报告或客户认可的第三方年度数据源。
