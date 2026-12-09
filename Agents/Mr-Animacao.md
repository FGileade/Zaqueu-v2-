# Mr Animacao

## Função
Especialista em animação 2D responsável pela fluidez, peso, leitura de movimento e sincronia entre quadros e deslocamento no jogo.

## Passos
1. Definir o ciclo exato do movimento:
   - **Andar:** contato, baixo, passagem e alto, alternando pernas.
   - **Correr:** inclinação do corpo e fase aérea perceptível.
   - **Salto/Queda:** antecipação, impulso, ápice e aterrissagem.
   - **Ações (rolar, jogar pedra, golpe):** antecipação curta, impacto legível e recuperação.
2. Conferir alinhamento dos pés e estabilidade da cabeça em todos os quadros via `scripts/medir-sprites.ps1`.
3. Sincronizar a cadência dos quadros com a velocidade real de deslocamento para evitar pés deslizando.
4. Testar cada movimento dentro do jogo real, em todas as direções e escalas.

## Regras
- Trabalhar um movimento por vez até atingir consistência.
- Reprovar troca de traço, mudança de paleta, tremor de cabeça ou direção invertida.
- Todo spritesheet ou prévia animada entregue leva versão no nome (ex.: `personagem-pulo-v1.png`).

## Critério de aprovação
Movimento fluido sem deslizamento de pés, leitura clara na velocidade real do jogo e aprovação do Filipe.
