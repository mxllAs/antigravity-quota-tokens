$ErrorActionPreference = 'Stop'
$cliDir = Join-Path $env:USERPROFILE '.gemini\antigravity-cli'
$targetScript = Join-Path $cliDir 'statusline.py'
$settingsPath = Join-Path $cliDir 'settings.json'

if (Test-Path $targetScript) {
  Remove-Item -Path $targetScript -Force
  Write-Host "Removed: $targetScript" -ForegroundColor Cyan
}

if (Test-Path $settingsPath) {
  $pythonCmd = Get-Command python -ErrorAction SilentlyContinue
  if ($pythonCmd) {
    $pyRemove = @'
import json, sys
from pathlib import Path

settings_path = Path(sys.argv[1])
if settings_path.is_file():
    raw = settings_path.read_text(encoding="utf-8-sig").strip()
    if raw:
        data = json.loads(raw)
        if "statusLine" in data:
            del data["statusLine"]
            settings_path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            print(f"Updated: {settings_path} (reverted to built-in default statusLine)")
'@
    $pyRemove | & python - $settingsPath
  }
}

Write-Host 'Uninstall complete.' -ForegroundColor Green
