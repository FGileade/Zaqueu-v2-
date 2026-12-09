<#
.SYNOPSIS
  Gera o conteudo de CREDITS.md a partir de um CSV de origem e licenca de assets.
.DESCRIPTION
  SOMENTE LEITURA por padrao: imprime o Markdown na tela sem gravar nem apagar arquivos.
  Colunas esperadas no CSV: Asset,Versao,Autor,Origem,Licenca
.EXAMPLE
  pwsh ./scripts/gerar-creditos.ps1 -Csv "assets-licencas.csv"
  pwsh ./scripts/gerar-creditos.ps1 -Csv "assets-licencas.csv" -Saida "CREDITS.md" -Gravar
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [string]$Csv,
  [string]$Saida = 'CREDITS.md',
  [switch]$Gravar
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if (-not (Test-Path -LiteralPath $Csv)) {
  Write-Error "CSV nao encontrado: $Csv"
  exit 1
}

$linhas = Import-Csv -LiteralPath $Csv
$md = New-Object System.Collections.Generic.List[string]
$md.Add('# Creditos e Licencas de Assets')
$md.Add('')
$md.Add('| Asset | Versao | Autor | Origem | Licenca |')
$md.Add('| --- | --- | --- | --- | --- |')

foreach ($item in $linhas) {
  $asset   = ($item.Asset   -replace '\|', '/').Trim()
  $versao  = ($item.Versao  -replace '\|', '/').Trim()
  $autor   = ($item.Autor   -replace '\|', '/').Trim()
  $origem  = ($item.Origem  -replace '\|', '/').Trim()
  $licenca = ($item.Licenca -replace '\|', '/').Trim()
  $md.Add("| $asset | $versao | $autor | $origem | $licenca |")
}

$conteudo = ($md -join "`n") + "`n"

if ($Gravar) {
  Set-Content -LiteralPath $Saida -Value $conteudo -Encoding UTF8
  Write-Host "CREDITS salvo em: $Saida ($($linhas.Count) itens)."
} else {
  Write-Output $conteudo
  Write-Host "[Modo somente leitura] Use -Gravar apenas quando desejar salvar em $Saida."
}
