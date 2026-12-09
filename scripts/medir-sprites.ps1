<#
.SYNOPSIS
  Mede celula, linha dos pes e altura util de cada quadro em uma spritesheet PNG.
.DESCRIPTION
  Script SOMENTE LEITURA. Nao altera, nao apaga e nao publica nenhum arquivo.
.EXAMPLE
  pwsh ./scripts/medir-sprites.ps1 -Caminho "src/assets/sprites/rogue.png" -LarguraCelula 12 -AlturaCelula 15
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [string]$Caminho,
  [Parameter(Mandatory = $true)]
  [int]$LarguraCelula,
  [Parameter(Mandatory = $true)]
  [int]$AlturaCelula,
  [int]$Linha = 0
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if (-not (Test-Path -LiteralPath $Caminho)) {
  Write-Error "Arquivo nao encontrado: $Caminho"
  exit 1
}

Add-Type -AssemblyName System.Drawing
$bmp = [System.Drawing.Bitmap]::new((Resolve-Path -LiteralPath $Caminho).Path)

try {
  $colunas = [math]::Floor($bmp.Width / $LarguraCelula)
  $linhas = [math]::Floor($bmp.Height / $AlturaCelula)
  Write-Host "Arquivo: $Caminho ($($bmp.Width)x$($bmp.Height) px) | Celula: ${LarguraCelula}x${AlturaCelula} | Grade: ${colunas}x${linhas}"

  if ($Linha -lt 0 -or $Linha -ge $linhas) {
    Write-Error "Linha $Linha fora do limite (0..$($linhas - 1))."
    exit 1
  }

  $resultados = @()
  for ($col = 0; $col -lt $colunas; $col++) {
    $x0 = $col * $LarguraCelula
    $y0 = $Linha * $AlturaCelula
    $minY = $AlturaCelula
    $maxY = -1

    for ($y = 0; $y -lt $AlturaCelula; $y++) {
      for ($x = 0; $x -lt $LarguraCelula; $x++) {
        $px = $bmp.GetPixel($x0 + $x, $y0 + $y)
        if ($px.A -gt 0) {
          if ($y -lt $minY) { $minY = $y }
          if ($y -gt $maxY) { $maxY = $y }
        }
      }
    }

    if ($maxY -ge $minY) {
      $altura = ($maxY - $minY) + 1
      $resultados += [PSCustomObject]@{
        Quadro = $col
        Celula = "${LarguraCelula}x${AlturaCelula}"
        TopoY  = $minY
        PesY   = $maxY
        Altura = $altura
      }
    }
  }

  if ($resultados.Count -eq 0) {
    Write-Host "Nenhum quadro com pixels visiveis encontrado na linha $Linha."
  } else {
    $resultados | Format-Table -AutoSize
  }
} finally {
  $bmp.Dispose()
}
