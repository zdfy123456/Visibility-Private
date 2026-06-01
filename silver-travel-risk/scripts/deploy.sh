#!/usr/bin/env bash
# ── 银发行程风险裁判系统 — 部署与回滚脚本 ──────────────────
# 用法:
#   ./scripts/deploy.sh up <version>           # 部署指定版本
#   ./scripts/deploy.sh canary <version> <pct> # 启动金丝雀
#   ./scripts/deploy.sh promote                # 金丝雀 → 全量
#   ./scripts/deploy.sh rollback [version]     # 回滚到上一版本
#   ./scripts/deploy.sh status                 # 查看当前状态
#   ./scripts/deploy.sh logs <service>         # 查看服务日志
#   ./scripts/deploy.sh health                 # 健康检查
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_DIR"

REGISTRY="${REGISTRY:-ghcr.io}"
REPO="${GITHUB_REPOSITORY:-your-org/silver-travel-risk}"
BACKEND_IMAGE="${REGISTRY}/${REPO}/silver-risk-backend"
FRONTEND_IMAGE="${REGISTRY}/${REPO}/silver-risk-frontend"
COMPOSE_FILE="docker-compose.prod.yml"
DEPLOY_LOG="${PROJECT_DIR}/deploy-history.log"
HEALTH_URL="${HEALTH_URL:-http://localhost:8000/health}"
CANARY_PORT="${CANARY_PORT:-8080}"

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'

log()  { echo -e "${GREEN}[$(date +'%H:%M:%S')]${NC} $*" | tee -a "$DEPLOY_LOG"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $*" | tee -a "$DEPLOY_LOG"; }
err()  { echo -e "${RED}[ERROR]${NC} $*" | tee -a "$DEPLOY_LOG"; }

# ── 健康检查 ────────────────────────────────────────────────
health_check() {
    local url="${1:-$HEALTH_URL}"
    local max_retries=${2:-30}
    local interval=${3:-2}

    log "健康检查: $url (最多 ${max_retries} 次)..."
    for i in $(seq 1 "$max_retries"); do
        if curl -sf "$url" > /dev/null 2>&1; then
            log "✅ 健康检查通过 (尝试 $i)"
            return 0
        fi
        sleep "$interval"
    done
    err "❌ 健康检查失败: $url"
    return 1
}

# ── 数据库备份 ──────────────────────────────────────────────
db_backup() {
    local tag="${1:-pre-deploy}"
    local backup_dir="${PROJECT_DIR}/backups/db"
    mkdir -p "$backup_dir"
    local backup_file="${backup_dir}/backup-${tag}-$(date +%Y%m%d-%H%M%S).sql.gz"

    log "数据库备份 → $backup_file"
    docker compose -f "$COMPOSE_FILE" exec -T postgres \
        pg_dump -U "${POSTGRES_USER:-silver_risk}" "${POSTGRES_DB:-silver_risk}" \
        | gzip > "$backup_file"
    log "✅ 备份完成 ($(du -h "$backup_file" | cut -f1))"
}

# ── 部署 ────────────────────────────────────────────────────
deploy_up() {
    local version="${1:-latest}"
    local grayscale_pct="${2:-100}"

    log "============================================"
    log "部署版本: $version (灰度 ${grayscale_pct}%)"
    log "============================================"

    db_backup "$version"
    docker pull "${BACKEND_IMAGE}:${version}"
    docker pull "${FRONTEND_IMAGE}:${version}"

    export BACKEND_IMAGE="${BACKEND_IMAGE}:${version}"
    export FRONTEND_IMAGE="${FRONTEND_IMAGE}:${version}"
    export COMMIT_SHA="$version"

    log "重启服务..."
    docker compose -f "$COMPOSE_FILE" up -d --remove-orphans

    health_check
    log "✅ 部署完成: $version"
}

# ── 金丝雀部署 ──────────────────────────────────────────────
deploy_canary() {
    local version="${1:-canary}"
    local pct="${2:-10}"

    log "============================================"
    log "金丝雀部署: $version → ${pct}% 流量"
    log "============================================"

    docker pull "${BACKEND_IMAGE}:${version}"
    docker pull "${FRONTEND_IMAGE}:${version}"

    export BACKEND_IMAGE="${BACKEND_IMAGE}:${version}"
    export FRONTEND_IMAGE="${FRONTEND_IMAGE}:${version}"
    export NGINX_PORT="$CANARY_PORT"

    log "启动金丝雀实例 (端口 $CANARY_PORT)..."
    docker compose -f "$COMPOSE_FILE" -p "silver-risk-canary" up -d

    health_check "http://localhost:${CANARY_PORT}/health" 20

    log "⚠️  金丝雀已启动。手动更新 Nginx 配置分流 ${pct}% 流量。"
    log "   观察指标: 错误率, P95 延迟, 5维评分一致性"
    log "   确认无问题后执行: ./scripts/deploy.sh promote"
    log "   发现问题立即回滚: ./scripts/deploy.sh rollback"
}

# ── 全量发布 ────────────────────────────────────────────────
deploy_promote() {
    log "============================================"
    log "金丝雀 → 全量发布"
    log "============================================"

    local canary_tag
    canary_tag=$(docker inspect "${BACKEND_IMAGE}:canary" --format '{{.Id}}' 2>/dev/null || echo "")

    if [ -z "$canary_tag" ]; then
        err "未找到 canary 镜像。确认金丝雀实例正在运行。"
        exit 1
    fi

    docker tag "${BACKEND_IMAGE}:canary" "${BACKEND_IMAGE}:latest"
    docker tag "${FRONTEND_IMAGE}:canary" "${FRONTEND_IMAGE}:latest"
    docker push "${BACKEND_IMAGE}:latest"
    docker push "${FRONTEND_IMAGE}:latest"

    export BACKEND_IMAGE="${BACKEND_IMAGE}:latest"
    export FRONTEND_IMAGE="${FRONTEND_IMAGE}:latest"

    docker compose -f "$COMPOSE_FILE" up -d
    health_check

    log "清理金丝雀实例..."
    docker compose -f "$COMPOSE_FILE" -p "silver-risk-canary" down

    log "✅ 全量发布完成"
}

# ── 回滚 ────────────────────────────────────────────────────
deploy_rollback() {
    local version="${1:-}"

    if [ -z "$version" ]; then
        version=$(git describe --tags --abbrev=0 HEAD~ 2>/dev/null || echo "latest")
    fi

    log "============================================"
    log "⚠️  回滚到: $version"
    log "============================================"

    read -rp "确认回滚? (输入 ROLLBACK 确认): " confirm
    if [ "$confirm" != "ROLLBACK" ]; then
        log "取消回滚"
        exit 0
    fi

    docker pull "${BACKEND_IMAGE}:${version}" 2>/dev/null || true
    docker pull "${FRONTEND_IMAGE}:${version}" 2>/dev/null || true

    export BACKEND_IMAGE="${BACKEND_IMAGE}:${version}"
    export FRONTEND_IMAGE="${FRONTEND_IMAGE}:${version}"

    log "切换镜像 → $version"
    docker compose -f "$COMPOSE_FILE" up -d

    health_check

    # 清理金丝雀 (如果存在)
    docker compose -f "$COMPOSE_FILE" -p "silver-risk-canary" down 2>/dev/null || true

    log "✅ 回滚完成: $version"
}

# ── 状态 ────────────────────────────────────────────────────
deploy_status() {
    echo "=== 部署状态 ==="
    echo ""
    echo "--- 运行中的容器 ---"
    docker compose -f "$COMPOSE_FILE" ps 2>/dev/null || echo "(无)"
    echo ""
    echo "--- 最近 5 条部署记录 ---"
    tail -5 "$DEPLOY_LOG" 2>/dev/null || echo "(无)"
    echo ""
    echo "--- 资源用量 ---"
    docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}" \
        $(docker compose -f "$COMPOSE_FILE" ps -q 2>/dev/null) 2>/dev/null || echo "(无)"
}

# ── 日志 ────────────────────────────────────────────────────
deploy_logs() {
    local service="${1:-}"
    docker compose -f "$COMPOSE_FILE" logs -f --tail=100 "$service"
}

# ── 主入口 ──────────────────────────────────────────────────
case "${1:-}" in
    up)
        deploy_up "${2:-latest}" "${3:-100}"
        ;;
    canary)
        deploy_canary "${2:-canary}" "${3:-10}"
        ;;
    promote)
        deploy_promote
        ;;
    rollback)
        deploy_rollback "${2:-}"
        ;;
    status)
        deploy_status
        ;;
    logs)
        deploy_logs "${2:-}"
        ;;
    health)
        health_check
        ;;
    *)
        echo "用法: $0 <命令> [参数...]"
        echo ""
        echo "命令:"
        echo "  up <version>             部署指定版本"
        echo "  canary <version> <pct>   金丝雀部署 (默认 10% 流量)"
        echo "  promote                  金丝雀 → 全量发布"
        echo "  rollback [version]       回滚 (默认上一版本)"
        echo "  status                   查看部署状态"
        echo "  logs <service>           查看服务日志"
        echo "  health                   健康检查"
        exit 1
        ;;
esac
