param(
  [switch]$Disable
)

$ErrorActionPreference = 'Stop'
$baseDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$sourceScript = Join-Path $baseDir 'statusline\statusline.py'
$cliDir = Join-Path $env:USERPROFILE '.gemini\antigravity-cli'
$targetScript = Join-Path $cliDir 'statusline.py'
$settingsPath = Join-Path $cliDir 'settings.json'

if (-not (Test-Path $sourceScript)) {
  throw "Source script not found: $sourceScript"
}

$pythonCmd = Get-Command python -ErrorAction SilentlyContinue
if (-not $pythonCmd) {
  throw 'Python 3 ("python") was not found in PATH. Please install Python 3 first.'
}

New-Item -ItemType Directory -Path $cliDir -Force | Out-Null
Copy-Item -Path $sourceScript -Destination $targetScript -Force

$targetUnix = $targetScript -replace '\\', '/'
$quotedTarget = if ($targetUnix -match '\s') { "`"$targetUnix`"" } else { $targetUnix }
$enabledPy = if ($Disable) { 'False' } else { 'True' }

$pyUpdate = @'
import json, sys
from pathlib import Path

settings_path = Path(sys.argv[1])
command_str = sys.argv[2]
enabled = sys.argv[3] == "True"

data = {}
if settings_path.is_file():
    raw = settings_path.read_text(encoding="utf-8-sig").strip()
    if raw:
        data = json.loads(raw)

data["statusLine"] = {
    "type": "command",
    "command": command_str,
    "enabled": enabled,
}
settings_path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
'@

$pyUpdate | & python - $settingsPath "python $quotedTarget" $enabledPy

Write-Host "Installed: $targetScript" -ForegroundColor Green
Write-Host "Updated:   $settingsPath (enabled=$(-not $Disable))" -ForegroundColor Cyan
