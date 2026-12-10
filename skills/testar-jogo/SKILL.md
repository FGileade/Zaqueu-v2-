---
name: testar-jogo
description: Roteiro de testes para as 12 fases, toque, controle, celular, login e save.
---

# Skill: Testar Jogo

## Roteiro de Testes
1. **Fases 1 a 12**: Verificar se a Fase 1 carrega o tutorial guiado, se as fases intermediárias apresentam guardas e arqueiros, e se a Fase 12 conclui com a escala do sicômoro e o encontro com Jesus (Lucas 19).
2. **Controles**: Testar D-pad touch, botões de ação (Pular, Agachar, Ocultar, Pedra), teclado e Gamepad físico (ocultação automática de controles touch quando conectado).
3. **Tela Cheia & PWA**: Verificar entrada em fullscreen e funcionamento do atualizador manual em `Ajustes → Atualizações` (com BuildInfo).
4. **Login & Save**: Testar o SSO Gileade Games e o salvamento/sincronização na nuvem Firestore sem perda de progresso local (`zaqueu_` keys).
