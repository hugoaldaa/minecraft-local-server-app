# Genera los assets que electron-builder necesita para el target appx (MSIX/APPX).
# Uso: powershell -ExecutionPolicy Bypass -File scripts/generate-appx-assets.ps1
# Salida: build/appx/*.png

Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$sourceIcon = Join-Path $root 'assets\icon.png'
$outDir = Join-Path $root 'build\appx'

if (-not (Test-Path $sourceIcon)) {
  throw "No se encontró el icono de origen: $sourceIcon"
}
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

# Fondo del tile: mismo tono oscuro que la interfaz de la app.
$background = [System.Drawing.Color]::FromArgb(255, 30, 30, 46) # #1E1E2E

function New-Tile {
  param(
    [int]$Width,
    [int]$Height,
    [string]$Name,
    [double]$Scale = 0.72
  )

  $bitmap = New-Object System.Drawing.Bitmap($Width, $Height)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.Clear($background)
  $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

  $source = [System.Drawing.Image]::FromFile($sourceIcon)
  try {
    $side = [Math]::Min($Width, $Height) * $Scale
    $ratio = [Math]::Min($side / $source.Width, $side / $source.Height)
    $drawWidth = [int]($source.Width * $ratio)
    $drawHeight = [int]($source.Height * $ratio)
    $x = [int](($Width - $drawWidth) / 2)
    $y = [int](($Height - $drawHeight) / 2)
    $graphics.DrawImage($source, $x, $y, $drawWidth, $drawHeight)
  } finally {
    $source.Dispose()
  }

  $path = Join-Path $outDir $Name
  $bitmap.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $graphics.Dispose()
  $bitmap.Dispose()
  Write-Output "  $Name ($Width x $Height)"
}

Write-Output "Generando assets appx en $outDir"
New-Tile -Width 50  -Height 50  -Name 'StoreLogo.png'         -Scale 0.78
New-Tile -Width 44  -Height 44  -Name 'Square44x44Logo.png'   -Scale 0.80
New-Tile -Width 71  -Height 71  -Name 'SmallTile.png'         -Scale 0.78
New-Tile -Width 150 -Height 150 -Name 'Square150x150Logo.png' -Scale 0.74
New-Tile -Width 310 -Height 310 -Name 'LargeTile.png'         -Scale 0.72
New-Tile -Width 310 -Height 150 -Name 'Wide310x150Logo.png'   -Scale 0.72
New-Tile -Width 620 -Height 300 -Name 'SplashScreen.png'      -Scale 0.55

# electron-builder solo ejecuta makepri (y genera resources.pri) si detecta
# assets con qualifier. Sin resources.pri, la certificación de la Store falla
# con "The package is missing a resources.pri file".
$scaledAssets = @(
  'StoreLogo',
  'Square44x44Logo',
  'SmallTile',
  'Square150x150Logo',
  'LargeTile',
  'Wide310x150Logo',
  'SplashScreen'
)
foreach ($name in $scaledAssets) {
  Copy-Item (Join-Path $outDir "$name.png") (Join-Path $outDir "$name.scale-100.png") -Force
  Write-Output "  $name.scale-100.png"
}

Write-Output 'Listo.'
