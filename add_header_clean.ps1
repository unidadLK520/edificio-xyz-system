$root = (Get-Location).ProviderPath
Get-ChildItem -Path .\frontend -Recurse -Include *.ts,*.tsx -File | Where-Object { $_.FullName -notmatch '\\.next' -and $_.FullName -notmatch '\\node_modules' } | ForEach-Object {
    $path = $_.FullName
    $rel = $path.Substring($root.Length+1) -replace "\\\\","/"
    $first = Get-Content -LiteralPath $path -First 1 -ErrorAction SilentlyContinue
    if ($null -eq $first -or $first -notmatch '^\s*//') {
        $content = Get-Content -LiteralPath $path -Raw
        $new = "// $rel`n" + $content
        Set-Content -LiteralPath $path -Value $new -Encoding utf8
        Write-Output "Updated $rel"
    }
}
