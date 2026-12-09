<#
.SYNOPSIS
  Lista os agentes oficiais da Gileade Games e verifica se os manuais existem em Agents/.
.DESCRIPTION
  Script SOMENTE LEITURA. Nao altera, nao apaga e nao publica nenhum arquivo.
.EXAMPLE
  pwsh ./scripts/listar-agentes.ps1
  pwsh ./scripts/listar-agentes.ps1 -PastaAgentes "./Agents"
#>
[CmdletBinding()]
param(
  [string]$PastaAgentes = 'Agents'
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$esperados = @(
  'Mr-Gileade-Games.md',
  'Mr-Arte.md',
  'Mr-GitHub.md',
  'Mr-Gameplay.md',
  'Mr-Engine.md',
  'Mr-Animacao.md',
  'Mr-QA.md',
  'Mr-Story.md',
  'Mr-Deploy.md'
)

$relatorio = foreach ($nome in $esperados) {
  $caminho = Join-Path -Path $PastaAgentes -ChildPath $nome
  $existe = Test-Path -LiteralPath $caminho
  [PSCustomObject]@{
    Agente  = [System.IO.Path]::GetFileNameWithoutExtension($nome)
    Arquivo = $caminho
    Status  = if ($existe) { 'OK' } else { 'FALTANDO' }
  }
}

$relatorio | Format-Table -AutoSize

if (Test-Path -LiteralPath $PastaAgentes) {
  $extras = Get-ChildItem -LiteralPath $PastaAgentes -Filter '*.md' |
    Where-Object { $esperados -notcontains $_.Name }
  if ($extras) {
    Write-Host "Agentes extras encontrados:"
    $extras | ForEach-Object { Write-Host " - $($_.Name)" }
  }
}
