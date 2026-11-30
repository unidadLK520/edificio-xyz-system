$root = (Get-Location).ProviderPath
Get-ChildItem -Path .\frontend -Recurse -Include *.ts,*.tsx -File | Where-Object { $_.FullName -notmatch '\\.next' -and $_.FullName -notmatch '\\node_modules' } | ForEach-Object {
    $lineCount = (Get-Content -LiteralPath $_.FullName).Count
    if ($lineCount -gt 300) {
        $rel = $_.FullName.Substring($root.Length+1) -replace "\\\\","/"
        Write-Output "$rel : $lineCount lines"
    }
}
