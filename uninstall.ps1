# Restores the previous theme and removes the files added by install.ps1.
& {
    $ErrorActionPreference = 'Stop'
    if (-not (Get-Command spicetify -ErrorAction SilentlyContinue)) { Write-Host 'Spicetify est introuvable.' -ForegroundColor Yellow; return }
    $data = "$(spicetify path userdata)".Trim()
    if (-not $data) { Write-Host 'Dossier Spicetify introuvable.' -ForegroundColor Yellow; return }
    $theme = Join-Path $data 'Themes\LiquidGlass'
    $previous = Join-Path $theme 'previous-theme.json'
    $old = if (Test-Path $previous) { Get-Content $previous -Raw | ConvertFrom-Json }

    if ("$(spicetify config current_theme)".Trim() -eq 'LiquidGlass') {
        # Windows PowerShell drops empty arguments, hence the quoted pair
        $name = if ($old.theme) { $old.theme } else { 'SpicetifyDefault' }
        $scheme = if ($old.scheme) { $old.scheme } else { '""' }
        spicetify config current_theme $name color_scheme $scheme | Out-Null
    }
    spicetify config extensions vinylLyrics.js- | Out-Null
    foreach ($path in (Join-Path $data 'Extensions\vinylLyrics.js'), $theme) {
        if (Test-Path $path) { Remove-Item $path -Recurse -Force }
    }
    spicetify apply
    Write-Host 'Desinstalle.' -ForegroundColor Green
}
