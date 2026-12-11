# Genera los logos de la ficha de Microsoft Store a partir de los assets del repo.
#
# Uso: powershell -NoProfile -ExecutionPolicy Bypass -File scripts/generate-store-art.ps1
# Salida: store-assets/logos/*.png
#
# Requisitos de la Store (apps MSIX):
# - 1:1 App tile icon: 300x300 (recomendado, no obligatorio).
# - 2:3 Poster art / 1:1 Box art: solo para juegos; en apps son opcionales.
# - 16:9 Super hero art: 1920x1080 (recomendado). No debe incluir texto.

Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$source = Join-Path $root 'assets\store-logo-300.png'
$poster = Join-Path $root 'docs\screenshots\microsoft-store\poster.png'
$outDir = Join-Path $root 'store-assets\logos'

if (-not (Test-Path $source)) {
  throw "No se encontró el logo de origen: $source"
}
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$background = [System.Drawing.Color]::FromArgb(255, 30, 30, 46) # #1E1E2E

function New-Canvas {
  param([int]$Width, [int]$Height, [string]$Name)

  $bitmap = New-Object System.Drawing.Bitmap($Width, $Height)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.Clear($background)
  $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  return @{ Bitmap = $bitmap; Graphics = $graphics; Path = (Join-Path $outDir $Name) }
}

# 1:1 App tile icon (300x300), aplanado sobre el fondo de la app.
$tile = New-Canvas -Width 300 -Height 300 -Name 'app-tile-300.png'
$img = [System.Drawing.Image]::FromFile($source)
$tile.Graphics.DrawImage($img, 0, 0, 300, 300)
$img.Dispose()
$tile.Bitmap.Save($tile.Path, [System.Drawing.Imaging.ImageFormat]::Png)
$tile.Graphics.Dispose(); $tile.Bitmap.Dispose()
Write-Output '  app-tile-300.png (300 x 300)'

# 1:1 Box art (1080x1080), opcional para apps.
$box = New-Canvas -Width 1080 -Height 1080 -Name 'box-art-1080.png'
$img = [System.Drawing.Image]::FromFile($source)
$box.Graphics.DrawImage($img, 0, 0, 1080, 1080)
$img.Dispose()
$box.Bitmap.Save($box.Path, [System.Drawing.Imaging.ImageFormat]::Png)
$box.Graphics.Dispose(); $box.Bitmap.Dispose()
Write-Output '  box-art-1080.png (1080 x 1080)'

# 2:3 Poster art (720x1080), opcional para apps.
if (Test-Path $poster) {
  Copy-Item $poster (Join-Path $outDir 'poster-720x1080.png') -Force
  Write-Output '  poster-720x1080.png (720 x 1080)'
}

# 16:9 Super hero art (1920x1080). Sin título ni texto, como exige la Store.
$heroPath = Join-Path $outDir 'super-hero-1920x1080.png'
$hero = New-Object System.Drawing.Bitmap(1920, 1080)
$g = [System.Drawing.Graphics]::FromImage($hero)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

$rect = New-Object System.Drawing.Rectangle(0, 0, 1920, 1080)
$brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
  $rect,
  [System.Drawing.Color]::FromArgb(255, 18, 20, 30),
  [System.Drawing.Color]::FromArgb(255, 42, 74, 43),
  35.0
)
$g.FillRectangle($brush, $rect)
$brush.Dispose()

$img = [System.Drawing.Image]::FromFile($source)
$side = 560
$x = [int]((1920 - $side) / 2)
$y = [int]((1080 - $side) / 2)
$g.DrawImage($img, $x, $y, $side, $side)
$img.Dispose()

$hero.Save($heroPath, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $hero.Dispose()
Write-Output '  super-hero-1920x1080.png (1920 x 1080)'

Write-Output "Listo: $outDir"
