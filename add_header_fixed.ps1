$root = (Get-Location).ProviderPath
# Find all .ts and .tsx files under frontend, excluding node_modules and .next
Get-ChildItem -Path .\frontend -Recurse -Include *.ts,*.tsx -File | Where-Object {
    $_.FullName -notmatch '\\.next' -and $_.FullName -notmatch '\\node_modules'
} | ForEach-Object {
    $filePath = $_.FullName
    $relPath = $filePath.Substring($root.Length + 1) -replace "\\\\","/"
    # Read first line
    $firstLine = Get-Content -LiteralPath $filePath -First 1 -ErrorAction SilentlyContinue
    if ($null -eq $firstLine -or $firstLine -notmatch '^\s*//') {
        $content = Get-Content -LiteralPath $filePath -Raw
        $newContent = "// $relPath`n" + $content
        Set-Content -LiteralPath $filePath -Value $newContent -Encoding utf8
        Write-Output "Added header to $relPath"
    }
}
