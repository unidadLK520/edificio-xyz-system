$root = (Get-Location).Path
Get-ChildItem -Path .\frontend -Recurse -Include *.ts,*.tsx | Where-Object { $_.FullName -notmatch '\\.next\\' -and -not $_.PSIsContainer } | ForEach-Object {
    $path = $_.FullName
    $rel = $path.Substring($root.Length+1) -replace "\\\\","/"
    $content = Get-Content -LiteralPath $path -Raw
    if ($content -notmatch '^\s*//') {
        $new = "// $rel`n" + $content
        Set-Content -LiteralPath $path -Value $new -Encoding utf8
    }
}
