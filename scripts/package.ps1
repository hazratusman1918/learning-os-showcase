$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$applicationRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$archivePath = Join-Path (Split-Path $applicationRoot -Parent) 'usman-learning-os-v0.1.zip'
if (Test-Path -LiteralPath $archivePath) { Remove-Item -LiteralPath $archivePath }
$archive = [System.IO.Compression.ZipFile]::Open($archivePath, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  Get-ChildItem -LiteralPath $applicationRoot -Recurse -File -Force | ForEach-Object {
    $relativePath = [System.IO.Path]::GetRelativePath($applicationRoot, $_.FullName).Replace('\', '/')
    # Package the integrated UI and its licensed public assets only.
    if ($relativePath -notmatch '^(data|backups|node_modules|release|outputs|\.git|\.codex|\.agents|Swat-Quest-for-Learning-OS)/' -and
        $relativePath -notmatch '^(Swat-Quest-for-Learning-OS\.zip|CODEX-PROMPT\.md)$' -and
        $relativePath -notmatch '(^|/)(\.env(\..*)?|[^/]+\.(db|sqlite(-.*)?|key|pem))$') {
      [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $_.FullName, "usman-learning-os/$relativePath", [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
  }
} finally { $archive.Dispose() }
Write-Output $archivePath
