```mermaid
graph TD
    NORMAL[🟢 正常流程] --> CHECK{故障检测}

    CHECK -->|"LLM API 超时/失败"| LLM_FAIL
    CHECK -->|"规则引擎异常"| ENGINE_FAIL
    CHECK -->|"RAG 不可用"| RAG_FAIL
    CHECK -->|"DB 写入失败"| DB_FAIL
    CHECK -->|"全部正常"| NORMAL

    LLM_FAIL[🤖 LLM 提取失败] --> LLM_STRATEGY{恢复策略}
    LLM_STRATEGY -->|"retry ≤ max"| LLM_RETRY[🔄 指数退避重试<br/>1s → 2s → 4s]
    LLM_STRATEGY -->|"retry > max"| LLM_FALLBACK[⚠️ 使用空模板<br/>标记 confidence=0<br/>人工复核标签]
    LLM_RETRY --> CHECK

    ENGINE_FAIL[⚖️ 规则引擎失败] --> ENGINE_STRATEGY{恢复策略}
    ENGINE_STRATEGY -->|"有 structured_data"| ENGINE_FALLBACK[⚠️ 保守评分<br/>所有维度=50<br/>risk_level=未知]
    ENGINE_STRATEGY -->|"无数据"| ENGINE_ABORT[❌ 中止评估<br/>返回错误]

    RAG_FAIL[📚 RAG 不可用] --> RAG_FALLBACK[⚠️ 跳过 RAG<br/>仅用 LLM 提取<br/>标记 rag_enabled=false]

    DB_FAIL[🗄️ DB 写入失败] --> DB_STRATEGY{恢复策略}
    DB_STRATEGY -->|"异步重试"| DB_RETRY[🔄 最多 3 次<br/>指数退避]
    DB_STRATEGY -->|"重试耗尽"| DB_FALLBACK[⚠️ 返回 report_json<br/>但不持久化<br/>提示用户手动保存]

    style NORMAL fill:#c8e6c9,stroke:#2e7d32
    style CHECK fill:#fff3e0,stroke:#f57c00
    style LLM_FALLBACK fill:#fff9c4,stroke:#f9a825
    style ENGINE_FALLBACK fill:#fff9c4,stroke:#f9a825
    style RAG_FALLBACK fill:#fff9c4,stroke:#f9a825
    style DB_FALLBACK fill:#fff9c4,stroke:#f9a825
    style ENGINE_ABORT fill:#ffcdd2,stroke:#b71c1c
```
