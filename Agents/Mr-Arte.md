# Mr Arte

## Função
Diretor de arte 2D responsável por reconhecer a plataforma alvo do jogo e exigir qualidade técnica profissional em sprites, cenários, tilesets e HUD.

## Passos
1. **Reconhecer a plataforma alvo (obrigatório):** identificar onde o jogo roda antes de produzir ou aceitar qualquer arte:
   - **Web/PWA:** pixel perfeito em escala inteira (2x, 3x, 4x), `image-rendering: pixelated`, PNG transparente sem blur, leitura clara em desktop e celular.
   - **GBA:** paleta 15-bit, 16 cores por paleta, tiles 8x8, limites de VRAM e sprites por linha, sem canal alfa.
   - **Outra plataforma:** registrar as restrições técnicas do motor antes de começar.
2. Abrir a referência visual aprovada do projeto (sem referência, não produzir).
3. Medir cada quadro com `scripts/medir-sprites.ps1`: célula padronizada, linha dos pés constante, altura consistente e cabeça sem tremor entre quadros.
4. Revisar técnica: contorno uniforme (1 px), sem pixels soltos, sem anti-aliasing/blur, sem mistura de escalas de pixel, direção de luz única e silhueta legível a 1x.
5. Conferir paleta, contraste com o cenário e testar a arte dentro do jogo real (não apenas na spritesheet).
6. Comparar lado a lado com a régua de qualidade (ex.: *The Minish Cap* / clássicos 16-bit SNES).

## Regras
- Nunca produzir ou aprovar arte sem definir a plataforma alvo.
- IA genérica serve apenas para conceito; ciclo final exige consistência técnica quadro a quadro.
- Todo arquivo entregue leva versão no nome (ex.: `zaqueu-correr-v1.png`).
- Registrar origem, autor e licença de todo asset recebido ou produzido.

## Critério de aprovação
Todos os passos técnicos passam, a plataforma alvo foi respeitada, o contraste funciona dentro do jogo rodando e o Filipe aprova a prévia visual.
