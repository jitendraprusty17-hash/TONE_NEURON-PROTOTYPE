# Reset Tone Neuron Prototype Demo State
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$StateFile = Join-Path $Root "prototype_data\session_state.json"

try {
    $resp = Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8000/api/v1/demo/reset" -TimeoutSec 2
    Write-Host "Demo state reset via live API." -ForegroundColor Green
} catch {
    if (Test-Path $StateFile) {
        Remove-Item $StateFile -Force
        Write-Host "Removed local state file; fresh state will initialize on next start." -ForegroundColor Yellow
    } else {
        Write-Host "State is already clean." -ForegroundColor Green
    }
}
