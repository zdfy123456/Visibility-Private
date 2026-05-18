# Silver Travel Risk - Agent Modules

Each module defines an abstract Agent interface for the pipeline.

| Module | Step | Input -> Output |
|--------|------|-----------------|
| input_parser | 1 | file -> raw_text |
| llm_extractor | 2 | raw_text -> structured_data (in apps/api) |
| risk_engine | 3 | structured_data -> risk_result |
| travel_agent | orchestrator | request -> full_result |
| report_generator | 4 | risk_result -> report |

## Pattern

All modules: interface.py defines dataclasses + abstract Agent class.
Concrete implementations in apps/api/app/services/.
Dependencies injected via constructor.
