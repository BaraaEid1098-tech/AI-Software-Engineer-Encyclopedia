# Creates .env with four random secrets. It never touches an existing file.
$root = Resolve-Path "$PSScriptRoot/../.."
$target = Join-Path $root '.env'
if (Test-Path $target) { Write-Output '.env already exists; nothing changed'; exit 0 }
$random = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$lines = Get-Content (Join-Path $root '.env.example') | ForEach-Object {
    if ($_ -match '^(\w+_PASSWORD|JWT_SIGNING_KEY)=$') {
        $bytes = New-Object byte[] 32
        $random.GetBytes($bytes)
        $_ + (-join ($bytes | ForEach-Object { $_.ToString('x2') }))
    } else { $_ }
}
[System.IO.File]::WriteAllLines($target, $lines)   # UTF-8 without BOM, which docker compose needs
Write-Output 'created .env'
