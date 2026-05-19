```mermaid
graph TD
    START([START]) --> SUPERVISOR

    subgraph "Supervisor Agent (ReAct Loop)"
        SUPERVISOR[🧠 Supervisor<br/>observe → think → act]
    end

    subgraph "Worker Agents"
        SAFETY[🛡️ SafetyGuard<br/>validate · strip_pii<br/>rate_limit]
        EXTRACT[📝 Extractor<br/>llm_extractor<br/>tool calling]
        ASSESS[⚖️ Assessor<br/>risk_engine<br/>kill_rules · 5-dim scoring]
        REPORT[📊 Reporter<br/>report_generator<br/>persist to DB]
    end

    subgraph "External Services"
        LLM[🤖 LLM API<br/>DashScope / Qwen]
        RAG[📚 RAG KB<br/>pgvector + BM25]
        DB[(🗄️ PostgreSQL<br/>itineraries + reports)]
    end

    SUPERVISOR -->|"1. validate"| SAFETY
    SAFETY -->|"raw_text ✓"| SUPERVISOR
    SUPERVISOR -->|"2. extract"| EXTRACT
    EXTRACT -->|"structured_data"| SUPERVISOR
    EXTRACT -.->|"tool call"| LLM
    SUPERVISOR -->|"3. assess"| ASSESS
    ASSESS -.->|"rag enhance"| RAG
    ASSESS -->|"risk_result"| SUPERVISOR
    SUPERVISOR -->|"4. report"| REPORT
    REPORT -->|"persist"| DB
    REPORT -->|"report_json"| SUPERVISOR
    SUPERVISOR --> END([END])

    style SUPERVISOR fill:#fff3e0,stroke:#f57c00,stroke-width:3px
    style SAFETY fill:#e8f5e9,stroke:#388e3c
    style EXTRACT fill:#e3f2fd,stroke:#1976d2
    style ASSESS fill:#fce4ec,stroke:#c62828
    style REPORT fill:#f3e5f5,stroke:#7b1fa2
    style LLM fill:#e0e0e0,stroke:#757575
    style RAG fill:#e0e0e0,stroke:#757575
    style DB fill:#e0e0e0,stroke:#757575
```
