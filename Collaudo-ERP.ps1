$ErrorActionPreference = "Stop"

Set-Location $PSScriptRoot

Clear-Host

Write-Host "=========================================="
Write-Host " GROVOX ERP LAB - COLLAUDO COMPLESSIVO"
Write-Host "=========================================="
Write-Host ""

$syntaxFailed = 0

$files = Get-ChildItem `
    -Path "js","data" `
    -Recurse -Filter "*.js"

foreach ($file in $files) {

    node --check $file.FullName

    if ($LASTEXITCODE -eq 0) {

        Write-Host "[OK] $($file.Name)" `
            -ForegroundColor Green

    } else {

        Write-Host "[ERRORE] $($file.Name)" `
            -ForegroundColor Red

        $syntaxFailed++
    }
}

$suites = @(
    "tests\database.test.cjs",
    "tests\permissions.test.cjs",
    "tests\sales.test.cjs",
    "tests\warehouse.test.cjs",
    "tests\coverage.test.cjs",
    "tests\erp-integration.test.cjs",
    "tests\sfa.test.cjs"
)

$totalPassed = 0
$totalFailed = 0
$suitesFailed = 0

foreach ($suite in $suites) {

    Write-Host ""

    if (-not (Test-Path $suite)) {

        Write-Host "Suite mancante: $suite" `
            -ForegroundColor Red

        $suitesFailed++
        continue
    }

    $output = & node $suite
    $code = $LASTEXITCODE

    $output | ForEach-Object {
        Write-Host $_
    }

    $text = $output -join "`n"

    if ($text -match 'TEST SUPERATI:\s*(\d+)') {
        $totalPassed += [int]$Matches[1]
    } else {
        $suitesFailed++
    }

    if ($text -match 'TEST FALLITI:\s*(\d+)') {
        $totalFailed += [int]$Matches[1]
    }

    if ($code -ne 0) {
        $suitesFailed++
    }
}

Write-Host ""
Write-Host "=========================================="
Write-Host " RISULTATO COMPLESSIVO"
Write-Host "=========================================="

Write-Host "TEST SUPERATI: $totalPassed" `
    -ForegroundColor Green

Write-Host "TEST FALLITI:  $totalFailed"

Write-Host "ERRORI SINTATTICI: $syntaxFailed"
Write-Host "ANOMALIE SUITE: $suitesFailed"

if (
    $totalFailed -eq 0 -and
    $syntaxFailed -eq 0 -and
    $suitesFailed -eq 0 -and
    $totalPassed -eq 139
) {

    Write-Host "COLLAUDO SUPERATO" `
        -ForegroundColor Green

    exit 0

} else {

    Write-Host "COLLAUDO DA VERIFICARE" `
        -ForegroundColor Red

    exit 1
}

