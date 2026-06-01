# 银发行程风险裁判系统 — 首次用户验证 & 上线清单

## Phase A: 部署前检查 (T-24h)

### 基础设施
- [ ] 生产服务器 Docker 24.0+ / Docker Compose 2.20+ 已安装
- [ ] PostgreSQL 15 + pgvector 扩展可用
- [ ] Redis 7 运行正常
- [ ] 域名 DNS 指向生产服务器
- [ ] SSL 证书已配置 (Let's Encrypt 或商业证书)
- [ ] 防火墙开放 80/443 端口

### 配置
- [ ] `.env.production` 已从 `.env.production.example` 创建并填入真实值
- [ ] `JWT_SECRET` ≥ 32 字符随机字符串
- [ ] `ENCRYPTION_KEY` 为 Base64 编码的 32 字节 AES 密钥
- [ ] `DASHSCOPE_API_KEY` 已配置 (阿里云国内 API)
- [ ] `CORS_ORIGINS` 限制为实际域名
- [ ] 数据库密码与开发环境不同

### 镜像
- [ ] 后端和前端 Docker 镜像已通过 CI 构建并推送至 Registry
- [ ] 镜像标签与部署版本一致
- [ ] `docker compose -f docker-compose.prod.yml config` 无错误

### 安全
- [ ] Nginx 安全头配置正确 (X-Frame-Options, XSS-Protection, HSTS)
- [ ] API 速率限制已启用
- [ ] 健康数据加密密钥已安全存储
- [ ] LLM API 仅使用国内 DashScope 端点

---

## Phase B: 首次部署 (T-0)

### 部署步骤
- [ ] 1. 数据库备份 (如已有数据)
   ```bash
   docker compose -f docker-compose.prod.yml exec postgres \
     pg_dump -U silver_risk silver_risk | gzip > pre-launch-backup.sql.gz
   ```
- [ ] 2. 启动生产服务
   ```bash
   ./scripts/deploy.sh up v0.3.0
   ```
- [ ] 3. 验证健康检查
   ```bash
   curl -f https://域名/health && echo "✅ Backend OK"
   curl -f https://域名/ && echo "✅ Frontend OK"
   ```
- [ ] 4. 验证 API 文档可访问
   ```bash
   curl -f https://域名/docs
   ```

### 数据库
- [ ] 5. Alembic 迁移已执行到最新版本
   ```bash
   docker compose -f docker-compose.prod.yml exec backend alembic current
   ```
- [ ] 6. pgvector 扩展可用
   ```sql
   SELECT extname, extversion FROM pg_extension WHERE extname='vector';
   ```

---

## Phase C: 首次用户功能验证

### 用户故事 1: 上传行程文件并评估风险

#### 步骤
- [ ] 1. 准备测试文件: 一个 .docx 行程文档 (如 "桂林4日游.docx")
- [ ] 2. 打开浏览器访问 `https://域名`
- [ ] 3. 上传文件，选择客群标签 (如: 年龄 65+, 无慢性病)
- [ ] 4. 等待处理完成 (应显示处理进度)

#### 验证点
- [ ] 文件上传成功，返回 itinerary ID
- [ ] 处理状态正确流转: `uploading → parsing → extracting → assessing → completed`
- [ ] 最终返回风险报告

### 用户故事 2: 查看风险报告

#### 验证点
- [ ] 总体风险等级显示正确 (低/中/高/极高)
- [ ] 5 维评分柱状图可读
- [ ] 一票否决规则 (Kill Rules) 正确触发 (如有)
- [ ] 风险叠加卡片显示有意义的叠加关系
- [ ] 改进建议与风险项匹配
- [ ] 报告可分享 (复制链接)

### 用户故事 3: Kill Rule 触发场景

#### 测试场景
- [ ] 准备包含高海拔 (>3500m) + 长时间徒步 (>4h/day) 的行程
- [ ] 预期: 触发 "高海拔 + 高强度运动" Kill Rule
- [ ] 准备包含无医疗点距离 >2h 的行程
- [ ] 预期: 触发 "医疗可及性不足" Kill Rule

### 用户故事 4: 边界场景

#### 验证点
- [ ] 上传空文件 → 返回友好错误提示
- [ ] 上传非 Word/PDF 格式 → 返回格式不支持提示
- [ ] 上传 15MB+ 大文件 → 返回文件过大提示
- [ ] 断网后重试 → 显示网络错误并提供重试按钮
- [ ] 浏览器后退 → 状态保持正确

---

## Phase D: 性能验证

### 响应时间
- [ ] 文件上传: < 3s (不含 LLM 处理)
- [ ] LLM 提取: < 30s (10 页文档)
- [ ] 风险评估: < 5s (规则引擎)
- [ ] 报告页面首屏: < 2s (LCP)
- [ ] `/health` 端点: < 100ms

### 并发
- [ ] 5 个并发上传请求 → 全部成功，无 5xx
- [ ] 10 个并发报告查看 → P95 延迟 < 3s

---

## Phase E: 灰度发布计划

### Day 1: 内部验证 (1% 流量)
- [ ] 仅允许办公网络 IP 访问
- [ ] 设置特性开关为保守配置 (所有新功能关闭)
- [ ] 内部团队完成 3 个真实行程评估
- [ ] 验证 LLM 提取准确率 > 80%

### Day 2-3: 小范围灰度 (10% 流量)
- [ ] 邀请 3-5 个合作旅行社试
- [ ] 收集反馈和建议
- [ ] 监控 Dashboard 观察错误率和延迟

### Day 4-5: 扩大灰度 (50% 流量)
- [ ] 根据反馈修复关键问题
- [ ] 确认无性能退化
- [ ] 准备全量发布

### Day 6: 全量发布 (100%)
- [ ] 打开所有用户访问
- [ ] 保持回滚能力 24h
- [ ] 7×24 监控值班

---

## Phase F: 回退预案

### 触发条件 (任一满足即回滚)
- [ ] 错误率 > 5% 持续 5 分钟
- [ ] P95 延迟 > 10s 持续 5 分钟
- [ ] Kill Rule 评估出现系统性错误 (与 Golden Dataset 偏差 > 10%)
- [ ] 数据损坏或健康数据泄露

### 回滚步骤
```bash
# 1. 立即回滚
./scripts/deploy.sh rollback

# 2. 验证回滚后服务正常
./scripts/deploy.sh health

# 3. 通知相关方
# 4. 事后复盘 (Postmortem)
```

### 回滚责任人
- 主责: DevOps/SRE 值班人员
- 确认: 技术负责人
- 通知: 产品经理 + 受影响用户

---

## Phase G: CI/CD 流水线触发条件

| 触发器 | 流水线 | 说明 |
|--------|--------|------|
| Push to `main`/`master` | CI | Lint + Test + Typecheck + Build |
| PR to `main`/`master` | CI (without deploy) | 同上，不部署 |
| 推送 `v*` tag | Deploy → Production | 自动构建镜像 + 部署 |
| `workflow_dispatch` → staging | Deploy → Staging | 手动部署到预发布环境 |
| `workflow_dispatch` → canary | Canary Release | 手动启动金丝雀发布 |
| `workflow_dispatch` → rollback | Rollback | 手动回滚 |

---

## Phase H: 签名确认

| 角色 | 姓名 | 签名 | 日期 |
|------|------|------|------|
| 开发负责人 | | | |
| QA 负责人 | | | |
| 运维负责人 | | | |
| 产品经理 | | | |

---

> 本清单应在上线前完成全部 Phase A-B-C 验证，Phase D-E-F-G 在灰度期间执行。
> 每完成一项，勾选对应的 checkbox 并记录验证结果。
