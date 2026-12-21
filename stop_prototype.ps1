# Stop Tone Neuron Prototype Services
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$PidDir = Join-Path $Root "prototype_data"

foreach ($name in @("backend.pid", "mascot.pid")) {
    $file = Join-Path $PidDir $name
    if (Test-Path $file) {
        $pidVal = Get-Content $file -ErrorAction SilentlyContinue
        if ($pidVal) {
            Stop-Process -Id ([int]$pidVal) -Force -ErrorAction SilentlyContinue
            Write-Host "Stopped $name (PID $pidVal)." -ForegroundColor Yellow
        }
        Remove-Item $file -Force -ErrorAction SilentlyContinue
    }
}
Write-Host "Tone Neuron prototype services stopped." -ForegroundColor Green
