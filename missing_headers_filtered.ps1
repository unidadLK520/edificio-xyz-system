$root = (Get-Location).ProviderPath
$missing = @()
Get-ChildItem -Path .\frontend -Recurse -Include *.ts,*.tsx -File | Where-Object { $_.FullName -notmatch '\\.next' -and $_.FullName -notmatch '\\node_modules' } | ForEach-Object {
    $first = Get-Content -LiteralPath $_.FullName -First 1 -ErrorAction SilentlyContinue
    if ($null -eq $first -or $first -notmatch '^\s*//') {
        $missing += $_.FullName
    }
}
$missingFile = Join-Path $root 'missing_headers_filtered.txt'
$missing | Set-Content -Path $missingFile -Encoding utf8
Write-Output "Missing headers written to $missingFile"
