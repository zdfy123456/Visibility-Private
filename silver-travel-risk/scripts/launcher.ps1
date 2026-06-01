$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = Split-Path -Parent $ScriptDir
$LogPath = Join-Path $ScriptDir "launcher.log"
$Host.UI.RawUI.WindowTitle = "银发风险裁判 - 启动中"

function Write-Log {
    param([string]$Message)
    $line = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') $Message"
    Add-Content -LiteralPath $LogPath -Value $line -Encoding UTF8
}

function Wait-HttpOk {
    param(
        [string]$Url,
        [int]$TimeoutSeconds = 90
    )

    for ($i = 1; $i -le $TimeoutSeconds; $i++) {
        try {
            $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 3
            if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 500) {
                return $true
            }
        } catch {
            Start-Sleep -Seconds 1
        }
    }
    return $false
}

Set-Content -LiteralPath $LogPath -Value "银发风险裁判启动日志 - $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" -Encoding UTF8
Set-Location -LiteralPath $ProjectRoot
Write-Log "ProjectRoot=$ProjectRoot"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  银发行程风险裁判系统 - 一键启动" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check Docker
Write-Host "[1/3] 检查 Docker 状态..." -ForegroundColor Yellow
Write-Log "Checking Docker"
try {
    docker info 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) {
        throw "Docker 未运行"
    }
    Write-Host "       Docker 运行正常" -ForegroundColor Green
} catch {
    Write-Host "[错误] Docker Desktop 未运行" -ForegroundColor Red
    Write-Host "       正在尝试启动 Docker Desktop..." -ForegroundColor Yellow
    Write-Log "Docker not running, trying to start Docker Desktop"

    $dockerDesktop = "C:\Program Files\Docker\Docker\Docker Desktop.exe"
    if (-not (Test-Path -LiteralPath $dockerDesktop)) {
        Write-Host "[错误] 找不到 Docker Desktop: $dockerDesktop" -ForegroundColor Red
        Write-Log "Docker Desktop executable missing: $dockerDesktop"
        Read-Host "请先安装或手动启动 Docker Desktop，然后按 Enter 退出"
        exit 1
    }

    Start-Process -FilePath $dockerDesktop

    $timeout = 120
    for ($i = 0; $i -lt $timeout; $i++) {
        Write-Host -NoNewline "`r       等待 Docker 启动... ($i/$timeout 秒)"
        Start-Sleep 1
        docker info 2>&1 | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Host ""
            Write-Host "       Docker 已就绪" -ForegroundColor Green
            break
        }
    }
    if ($LASTEXITCODE -ne 0) {
        Write-Host ""
        Write-Host "[错误] Docker 启动超时，请手动启动 Docker Desktop 后重试" -ForegroundColor Red
        Write-Log "Docker startup timeout"
        Read-Host "按 Enter 退出"
        exit 1
    }
}

# Step 2: Start containers
Write-Host "[2/3] 启动容器服务..." -ForegroundColor Yellow
Write-Log "Running docker compose up"
docker compose up -d --remove-orphans
if ($LASTEXITCODE -ne 0) {
    Write-Host "[错误] 容器启动失败，请检查 .env 配置和 Docker 状态" -ForegroundColor Red
    Write-Log "docker compose up failed with exit code $LASTEXITCODE"
    Read-Host "按 Enter 退出"
    exit 1
}
Write-Host "       容器已启动" -ForegroundColor Green
Write-Log "Containers started"

# Step 3: Wait and open browser
Write-Host "[3/3] 等待服务就绪..." -ForegroundColor Yellow
Write-Log "Waiting for backend health"
if (-not (Wait-HttpOk -Url "http://localhost:8000/health" -TimeoutSeconds 90)) {
    Write-Host "[错误] 后端未在预期时间内就绪: http://localhost:8000/health" -ForegroundColor Red
    Write-Log "Backend health timeout"
    docker compose ps
    Read-Host "按 Enter 退出"
    exit 1
}

Write-Log "Waiting for frontend"
if (-not (Wait-HttpOk -Url "http://localhost" -TimeoutSeconds 90)) {
    Write-Host "[错误] 前端未在预期时间内就绪: http://localhost" -ForegroundColor Red
    Write-Log "Frontend timeout"
    docker compose ps
    Read-Host "按 Enter 退出"
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  系统启动成功!" -ForegroundColor Green
Write-Host "  前端:     http://localhost" -ForegroundColor White
Write-Host "  API 文档: http://localhost/docs" -ForegroundColor White
Write-Host "  后端:     http://localhost:8000" -ForegroundColor White
Write-Host ""
Write-Host "  关闭系统请运行: docker compose down" -ForegroundColor Gray
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Log "Opening browser"
Start-Process "http://localhost"
Read-Host "按 Enter 关闭此窗口（容器继续在后台运行）"
