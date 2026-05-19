```mermaid
graph TD
    START([START]) --> A[validate]
    A -->|✓ 文件有效| B[parse]
    A -->|✗ 无效| F[report]

    B -->|✓ 解析成功| C[extract]
    B -->|✗ 解析失败| F[report]

    C -->|高置信度| D[rag_enhance]
    C -->|低置信度| C
    C -->|✗ 提取失败| F[report]

    D -->|RAG 上下文| E[assess]
    D -->|RAG 不可用| E

    E -->|Kill Rule 触发| F[report]
    E -->|正常| F[report]

    F --> END([END])

    style A fill:#f0f0f0,stroke:#333
    style B fill:#e8f4fd,stroke:#1976d2
    style C fill:#fff3e0,stroke:#f57c00
    style D fill:#e8f5e9,stroke:#388e3c
    style E fill:#fce4ec,stroke:#c62828
    style F fill:#f3e5f5,stroke:#7b1fa2
```
