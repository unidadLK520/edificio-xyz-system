$root = (Get-Location).ProviderPath
Get-ChildItem -Path .\frontend -Recurse -Include *.ts,*.tsx | ForEach-Object {
    $path = $_.FullName
    $rel = $path.Substring($root.Length+1).Replace('\\','/')
    $first = Get-Content -Path $path -First 1
    if ($first -notmatch '^\s*//') {
        $content = Get-Content -Path $path
        $new = @("// $rel") + $content
        Set-Content -Path $path -Value $new
    }
}
