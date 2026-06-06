# Benchmark 数据来源说明

当前 Benchmark 页面使用 `frontend/src/data/benchmark-sources.ts` 管理来源字段。

## 数据状态

当前国家/地区成熟度矩阵为 mock data 和 internal reference，仅用于受控商业演示，不是权威排名。

## 字段

- sourceName
- sourceUrl
- sourceYear
- methodology
- updateFrequency
- dataStatus
- lastReviewedAt
- reviewer
- notes

## 正式交付要求

正式交付前需替换为可追溯年度指标库，并保留每项指标的来源链接、年份、统计口径和复核责任人。
