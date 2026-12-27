# Memória do Projeto — Zaqueu: Os Telhados de Jericó (Gileade Games)

## Estado atual
- Jogo no ar em **zaqueurun.vercel.app**.
- Versão Web/PWA 2D com 12 fases (baseada em Lucas 19:1–10).
- Suporte a teclado, toque, Gamepad API (com vibração) e PWA instalável com atualizador manual em `Ajustes → Atualizações` e exibição de data/hora do build e SHA.
- Suporte a tela cheia automática ao iniciar e ocultação de controles virtuais quando um Gamepad físico está conectado.

## Decisões
- Login único via SSO Gileade Games (`src/sso.ts`, rotas `/sso/iniciar` e `/sso/retorno`).
- Save na nuvem via Firestore (`src/cloudSave.ts`, `src/game/mergeProgress.ts`, eventos `zaqueu:save`, `zaqueu:reset`, `zaqueu:progress`).
- Arte baseada no *Shattered Pixel Dungeon* (GPL-3.0) com código público e créditos registrados em `CREDITS.md`.
- Branch `main` protegida: envios ocorrem por branch e o Claude Code revisa, testa e publica com a aprovação do Filipe.

## Pendências
- Validar vibração e mapeamento em controles físicos (Xbox, PlayStation, Nintendo).
- Testar instalação PWA real em Android e iOS.

## Não mexer (Itens Protegidos)
- Login único: `src/sso.ts`, `/sso/iniciar`, `/sso/retorno`, `vercel.json`.
- Save na nuvem: `src/cloudSave.ts`, `src/game/mergeProgress.ts`, eventos `zaqueu:save`, `zaqueu:reset`, `zaqueu:progress`.
- Data e código do build: `__BUILD_TIME__` e `__BUILD_SHA__` no `vite.config.ts`, `src/build-info.d.ts`, `src/components/BuildInfo.tsx`.
- Chaves do localStorage com prefixo `zaqueu_`.
- Dependência `firebase`, `LICENSE`, `LICENCA.md`, `CREDITS.md`.

- [ ] 12/12/2026, branch `feat/abertura-gileade` (juntado e publicado em 12/12/2026): vídeo de abertura Gileade Games, uma vez por sessão, tela "Toque para começar" e vídeo com som, toque ou tecla pula.
- [ ] 12/12/2026, branch `feat/abertura-video-v2` (juntado e publicado em 12/12/2026): troca o vídeo da abertura pelo novo (vertical, 3,7 s).
- [ ] 12/12/2026, branch `feat/abertura-sem-som` (PR aberto, não juntado): abertura sem som, sem a tela "Toque para começar"; começa sozinha e um toque pula.

## Padrão dos jogos Gileade Games (14/12/2026)
- Entrada com duas opções: "Login" (conta Gileade, save na nuvem) ou "Jogar como convidado" (save só no aparelho). Aqui: `src/components/EntryGate.tsx`, aparece sem conta; a escolha de convidado vale na aba (`sessionStorage gge_entrada`).
- Nas opções de salvar: "Salvar e voltar ao Gileade Games" no menu START (`src/portal.ts`): grava na nuvem (espera até 4 s) e abre https://gileadegames.vercel.app. Branch `feat/padrao-entrada`.

## Padrão completo em prévia (22/12/2026, branch `feat/padrao-gileade-games`)
- Peças comuns a todos os jogos em `src/gileade/`: salvar, instalar, tela cheia, controle, voltar, suporte. Mudou aqui, muda em todos.
- 3 slots na conta (`main`, `2`, `3`); `src/cloudSave.ts` continua dono do save e dos eventos `zaqueu:*`. "Apagar" apaga só o slot em uso.
- Os slots 2 e 3 dependem das regras do Firestore aceitarem os três: publicar as regras ANTES deste jogo.
- `src/portal.ts` e `src/hooks/usePWAInstall.ts` saíram; as peças novas fazem o trabalho deles.
- Ponto de volta: main b7a019f.

## Carcaça Xbox como padrão (27/12/2026, branch `feat/carcaca-xbox`, PR em rascunho, NÃO publicar sem o sim do Gileade)
- Padrão passa a ser a carcaça "Verde-escuro" (`xbox`); quem já jogava passa uma vez (`zaqueu_gamepad_theme_v`). Nomes: Claro, Verde-escuro, Azul e vermelho. "Ajustes" virou "Configurações".
