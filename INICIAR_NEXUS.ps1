$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
$port = 5500
$url = "http://localhost:$port"
$python = if (Get-Command py -ErrorAction SilentlyContinue) { "py" } elseif (Get-Command python -ErrorAction SilentlyContinue) { "python" } else { $null }
if (-not $python) { Write-Host "No se encontro Python 3." -ForegroundColor Red; Read-Host "Enter para cerrar"; exit 1 }
Start-Job -ScriptBlock { param($u) Start-Sleep -Seconds 2; Start-Process $u } -ArgumentList $url | Out-Null
Write-Host "Cosmic Nexus Infinity: $url" -ForegroundColor Cyan
Write-Host "Ctrl + C para detener." -ForegroundColor Yellow
& $python -m http.server $port
