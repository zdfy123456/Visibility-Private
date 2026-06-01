# 银发AI — 桌面快捷方式创建脚本
# 右键 → 使用 PowerShell 运行，或在终端中执行:
#   powershell -ExecutionPolicy Bypass -File "g:\银发AI项目\silver-travel-risk\scripts\create-shortcut.ps1"

$ErrorActionPreference = "Stop"

$ProjectRoot = "g:\银发AI项目\silver-travel-risk"
$Launcher    = "$ProjectRoot\scripts\launcher.ps1"
$Icon        = "$ProjectRoot\scripts\app-icon.ico"
$Desktop     = [Environment]::GetFolderPath("Desktop")
$Shortcut    = "$Desktop\银发风险裁判.lnk"

Write-Host ""
Write-Host "  银发AI — 桌面快捷方式创建工具" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# ── 检查必要文件是否存在 ──────────────────────────────
if (-not (Test-Path $Launcher)) {
    Write-Host "  [错误] 找不到 launcher.bat: $Launcher" -ForegroundColor Red
    pause
    exit 1
}
if (-not (Test-Path $Icon)) {
    Write-Host "  [错误] 找不到图标文件: $Icon" -ForegroundColor Red
    pause
    exit 1
}

# ── 创建桌面快捷方式（可见窗口，方便显示 Docker/启动错误） ─────
$WshShell = New-Object -ComObject WScript.Shell
$sc = $WshShell.CreateShortcut($Shortcut)
$sc.TargetPath       = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
$sc.Arguments        = "-NoProfile -ExecutionPolicy Bypass -File `"$Launcher`""
$sc.WorkingDirectory = $ProjectRoot

# 使用项目自带科技风图标
$sc.IconLocation     = $Icon
$sc.Description      = "银发行程风险裁判系统 — 一键启动全部服务"
$sc.Save()

Write-Host "  [OK] 桌面快捷方式已创建: 银发风险裁判.lnk" -ForegroundColor Green
Write-Host ""
Write-Host "═══════════════════════════════════" -ForegroundColor Cyan
Write-Host "  完成！桌面已生成「银发风险裁判」图标"
Write-Host ""
Write-Host "  双击即可一键启动，首次需 1-2 分钟构建镜像"
Write-Host "  之后每次启动约 10 秒"
Write-Host ""
Write-Host "  启动后访问:"
Write-Host "    前端:   http://localhost"
Write-Host "    API:    http://localhost/docs"
Write-Host "    后端:   http://localhost:8000"
Write-Host "═══════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
pause
