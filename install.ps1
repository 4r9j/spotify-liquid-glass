# Installs the Liquid Glass theme and the vinyl lyrics view for Spicetify.
# Works from a downloaded folder, or straight from GitHub with: irm <raw url>/install.ps1 | iex
& {
    $ErrorActionPreference = 'Stop'
    $repo = '4r9j/spotify-liquid-glass'
    $files = 'vinylLyrics.js', 'LiquidGlass/color.ini', 'LiquidGlass/theme.js', 'LiquidGlass/user.css'

    if (-not (Get-Command spicetify -ErrorAction SilentlyContinue)) {
        Write-Host 'Spicetify est introuvable. Installe-le depuis https://spicetify.app, puis relance ce script.' -ForegroundColor Yellow
        return
    }
    $data = "$(spicetify path userdata)".Trim()
    if (-not $data -or -not (Test-Path $data)) {
        Write-Host 'Dossier Spicetify introuvable. Lance "spicetify" une fois, puis relance ce script.' -ForegroundColor Yellow
        return
    }

    # Gather every file first, so a failed download leaves the current setup untouched
    $local = $PSScriptRoot -and (Test-Path (Join-Path $PSScriptRoot 'vinylLyrics.js'))
    $temp = Join-Path ([IO.Path]::GetTempPath()) ("liquid-glass-" + [guid]::NewGuid())
    New-Item -ItemType Directory -Force (Join-Path $temp 'LiquidGlass') | Out-Null
    try {
        foreach ($file in $files) {
            $target = Join-Path $temp $file
            if ($local) { Copy-Item (Join-Path $PSScriptRoot $file) $target }
            else {
                [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
                Invoke-WebRequest "https://raw.githubusercontent.com/$repo/main/$file" -OutFile $target -UseBasicParsing
            }
        }

        $extensions = Join-Path $data 'Extensions'
        $theme = Join-Path $data 'Themes\LiquidGlass'
        New-Item -ItemType Directory -Force $extensions, $theme | Out-Null

        # Remember the previous theme once, for uninstall.ps1
        $previous = Join-Path $theme 'previous-theme.json'
        $current = "$(spicetify config current_theme)".Trim()
        if ($current -ne 'LiquidGlass') {
            @{ theme = $current; scheme = "$(spicetify config color_scheme)".Trim() } | ConvertTo-Json | Set-Content $previous -Encoding UTF8
        }

        Copy-Item (Join-Path $temp 'vinylLyrics.js') $extensions -Force
        Copy-Item (Join-Path $temp 'LiquidGlass\*') $theme -Force
    }
    finally { Remove-Item $temp -Recurse -Force }

    spicetify config current_theme LiquidGlass color_scheme Dark inject_css 1 replace_colors 1 inject_theme_js 1 | Out-Null
    spicetify config extensions vinylLyrics.js | Out-Null

    # A fresh Spicetify has no backup yet and must create one before applying
    $config = Join-Path $data 'config-xpui.ini'
    $hasBackup = (Test-Path $config) -and (Select-String -Path $config -Pattern '^\s*version\s*=\s*\S' -Quiet)
    if ($hasBackup) { spicetify apply } else { spicetify backup apply }
    if ($LASTEXITCODE -ne 0) {
        Write-Host 'Spicetify a signale une erreur. Essaie : spicetify update, puis spicetify backup apply' -ForegroundColor Yellow
        return
    }
    Write-Host 'Termine ! Lance une musique, puis clique sur le disque dans la barre du lecteur.' -ForegroundColor Green
}
