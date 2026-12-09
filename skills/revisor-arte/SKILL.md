---
name: revisor-arte
description: Revisa sprites, tilesets e HUD garantindo adequação à plataforma alvo, alinhamento de quadros e qualidade técnica profissional.
---

# Revisor de Arte

## Quando usar
Sempre antes de aprovar, integrar ou atualizar qualquer sprite, folha de animação, tileset, cenário ou elemento de HUD.

## Passo a passo
1. **Confirmar a plataforma alvo:** verificar se o jogo é Web/PWA, GBA ou outra plataforma e carregar as restrições técnicas correspondentes (ver `Agents/Mr-Arte.md`).
2. **Medir os quadros:** executar `scripts/medir-sprites.ps1` para conferir tamanho da célula, linha dos pés e variação de altura entre quadros.
3. **Inspecionar qualidade de pixel:** verificar contorno consistente (1 px), ausência de blur/anti-aliasing, pixels soltos ou escalas misturadas.
4. **Conferir paleta e leitura:** checar se as cores permanecem coerentes entre quadros e se a silhueta se destaca sobre o cenário real.
5. **Conferir versionamento e créditos:** validar se o arquivo possui versão no nome (`-v1`, `-v2`) e se origem e licença estão registradas.
6. **Emitir parecer:** aprovar ou listar objetivamente os ajustes necessários antes de levar ao Filipe.
