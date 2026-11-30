$root = (Get-Location).ProviderPath
Get-ChildItem -Path .\frontend -Recurse -Include *.ts,*.tsx -File | Where-Object { $_.FullName -notmatch '\\.next' -and $_.FullName -notmatch '\\node_modules' } | ForEach-Object {
    $first = Get-Content -LiteralPath $_.FullName -First 1 -ErrorAction SilentlyContinue
    if ($null -eq $first -or $first -notmatch '^\s*//') {
        Write-Output $_.FullName
    }
}
