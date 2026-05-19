```mermaid
graph TD
    OBSERVE[👁️ OBSERVE<br/>读取 state: confidence,<br/>kill_rules, retry_count,<br/>timeout, errors] --> THINK

    THINK{🧠 THINK<br/>评估 DecisionPolicy} -->|"confidence < threshold<br/>+ retries_left"| RETRY
    THINK -->|"kill_rule triggered<br/>+ early_exit"| SKIP
    THINK -->|"rag_enabled<br/>+ no context"| RAG
    THINK -->|"retry_count ≥ max<br/>+ partial data"| FALLBACK
    THINK -->|"timeout or<br/>errors ≥ max"| ABORT
    THINK -->|"all clear"| PROCEED

    RETRY[🔄 RETRY<br/>retry_count++<br/>re-execute current agent] --> OBSERVE

    RAG[📚 RAG_ENHANCE<br/>检索知识库<br/>注入上下文] --> PROCEED

    SKIP[⏭️ SKIP_TO_REPORT<br/>Kill Rule 触发<br/>跳过详细评分] --> REPORT

    FALLBACK[⚠️ FALLBACK<br/>降级处理<br/>用最小数据继续] --> PROCEED

    ABORT[❌ ABORT<br/>不可恢复<br/>返回错误] --> END_FAIL

    PROCEED[✅ PROCEED<br/>执行 ACT<br/>进入下一步] --> END_OK

    REPORT[📊 → Reporter]

    END_OK((继续流程))
    END_FAIL((终止流程))

    style OBSERVE fill:#e8eaf6,stroke:#3949ab
    style THINK fill:#fff3e0,stroke:#f57c00,stroke-width:3px
    style RETRY fill:#fff9c4,stroke:#f9a825
    style RAG fill:#e8f5e9,stroke:#388e3c
    style SKIP fill:#ffebee,stroke:#c62828
    style FALLBACK fill:#fff3e0,stroke:#ef6c00
    style ABORT fill:#ffcdd2,stroke:#b71c1c
    style PROCEED fill:#c8e6c9,stroke:#2e7d32
```
