# Memória do Projeto — Gileade Games

## Decisões
- **09/12/2026:** Estrutura oficial do orquestrador (`Agents/Mr-Gileade-Games.md`), 5 subagentes, 4 skills e 3 scripts PowerShell somente leitura padronizada no repositório.
- **09/12/2026:** Projeto atual em desenvolvimento: *Zaqueu: Os Telhados de Jericó* (plataforma 2D Web/PWA, 12 fases, Lucas 19:1–10, referências Assassin's Creed e Aladdin SNES).
- **09/12/2026:** Sprites e tilesets adotados do pacote *Shattered Pixel Dungeon* (licença GPL-3.0, créditos registrados em `CREDITS.txt`).
- **09/12/2026:** Layout da interface padronizado como console portátil/gamepad interativo com seletor de estilo (**Nintendo**, **PlayStation**, **Xbox**), botões limpos sem textos descritivos e mecânica de jogar pedra no botão **Y** (ou **△**) para distrair guardas romanos.

## Estado atual
- **09/12/2026:** Build Vite/TypeScript e verificação `tsc --noEmit` passando sem erros; servidor de preview ativo.
- **09/12/2026:** 12 fases jogáveis (Fase 1 introdução guiada até Fase 12 escalada do sicômoro e encontro ilustrado com Jesus), suporte a teclado, toque e Web Gamepad API com vibração.
- **09/12/2026:** Inventário `assets-licencas.csv` e `CREDITS.md` unificado criados na raiz com os 7 assets do *Shattered Pixel Dungeon* (GPL-3.0).
- **09/12/2026:** `GDD.md` completo criado na raiz e agentes complementares `Agents/Mr-QA.md`, `Agents/Mr-Story.md` e `Agents/Mr-Deploy.md` adicionados (com `scripts/listar-agentes.ps1` atualizado).
- **09/12/2026:** Polimento de gameplay e engine concluído: perdão de degrau no parkour (+5px), mira direcional da pedra de dentro do esconderijo, *Salto de Fé* direto no feno e partículas de ação (poeira, faíscas de toldo, palha, lascas e brilho de moedas).
- **09/12/2026:** Polimento visual de Jericó e animações concluído: partículas ambientais de poeira/folhas douradas do sicômoro, pássaros no céu, estandartes ao vento, braseiros acesos ao amanhecer/entardecer, escudo romano (*scutum*) nos guardas, squash-and-stretch, cachecol animado e gesto de arremesso em Zaqueu.
- **09/12/2026:** Auditoria matemática de QA aprovada nas 12 fases (0 falhas de plataformas, escaladas, esconderijos, guardas, arqueiros, checkpoints e sicômoro final).
- **09/12/2026:** Trilha sonora retrô de Jericó em Web Audio (escala Hijaz para parkour + tema sereno para o sicômoro e encontro com Jesus) com botão independente de ligar/desligar música no console.
- **09/12/2026:** Sistema de 36 medalhas de desempenho (Furtivo, Colecionador e Veloz) integrado ao seletor das 12 fases, tela de conclusão e tela de vitória.
- **09/12/2026:** Pacote PWA completo instalado (`vite-plugin-pwa`, manifesto, ícones PNG 180/192/512/maskable + SVG registrados em `CREDITS.md`, cache offline Workbox, botão de instalação no console com guia iOS Safari e aviso de modo offline).
- **09/12/2026:** Sistema de console estilo PS5 implementado com equipe de agentes (`Mr-GitHub`, `Mr-Arte`, `Mr-Gameplay`, `Mr-Engine`, `Mr-QA`): Home Hub com cartões de atividade, Centro de Controle na pausa com atalhos rápidos, Menu de Configurações em 2 painéis (Áudio com volumes independentes, Controles com estilo/vibração/teste, Tela com filtros Nítido/CRT/Quente e acessibilidade, Jogo com dificuldade dos guardas e reset seguro) e navegação completa por D-Pad, teclado, toque e Gamepad API. Referências open-source estudadas no GitHub (`Playstation-Revamp`, `ps5-homebrew-ui`, `game-console-ui-theme`, `norigin-spatial-navigation`), sem adicionar dependências externas.
- **09/12/2026:** Barra superior do console limpa: seletor de console (PlayStation/Xbox/Nintendo), botão de instalar app PWA e atalhos rápidos centralizados dentro do botão **START**.
- **09/12/2026:** Tema completo multi-console unificado (`src/game/consoleTheme.ts`): toda a aplicação — fundo da página, carcaça do portátil (incluindo Joy-Con azul/vermelho no Nintendo Switch), barra superior, Home Hub, menu START, Configurações em 2 painéis, seletor de fases, HUD e telas de conclusão/vitória — adapta identidade visual, cores de foco, bordas e títulos de sistema conforme a escolha do jogador entre **PlayStation 5**, **Xbox Series** e **Nintendo Switch**.
- **09/12/2026:** Identidade física exclusiva de hardware por marca aplicada ao console portátil (`ConsoleShell.tsx`) e traços vetoriais finos iluminados em SVG (`ControllerTraceIcon.tsx`) substituindo completamente as fotos nos menus START e Configurações → Controles: **PlayStation 5** (carcaça branca e preta DualSense com filete LED azul, D-Pad segmentado em 4 pontas, botões cristalinos `△ □ ○ ✕` e pílulas Create/Options), **Xbox Series** (carbono fosco, disco D-Pad híbrido octogonal, botões esféricos domo coloridos e botão Guide esmeralda) e **Nintendo Switch** (Joy-Con Neon Azul/Vermelho, 4 botões direcionais circulares independentes, `X/Y/A/B` pretos foscos e `−`/`+`). Fotos antigas removidas e créditos atualizados.
- **09/12/2026:** Contraste estrutural chanfrado (luz no topo + sombra de encaixe) reforçado nas linhas da carcaça, moldura da tela e caixas dos 3 consoles, junto com cavidades (*sockets*), sombreamento 3D e curso elástico firme de "afundar e voltar" em todos os botões espelhando toque, teclado e controle físico USB/BT em tempo real.
- **09/12/2026:** UX Simplicidade aplicada em todas as telas (Home Hub, menu START, Ajustes, Seletor de Fases, Conclusão, História, Vitória e modal PWA) + ajuste de enquadramento `100dvh` para caber 100% na tela em retrato, paisagem e desktop + Scroll Lock real (trava de rolagem/pull-to-refresh na página preservando rolagem interna `.scroll-region` nos menus).
- **09/12/2026:** Novo ícone oficial geométrico de alto contraste criado (Zaqueu saltando sobre os telhados de Jericó em direção ao sicômoro dourado) e exportado para o pacote completo da aplicação e PWA (`pwa-512x512.png`, `pwa-192x192.png`, `pwa-maskable-512x512.png`, `apple-touch-icon.png`, `favicon.ico` e `icon.svg`).
- **09/12/2026:** Skill **Buscar Atualizações (MVP)** implementada em `Ajustes → Atualizações` com botão **Procurar Atualizações** (`src/hooks/useAppUpdater.ts`) utilizando `virtual:pwa-register`, ciclo completo do Service Worker (`registration.update()` + `SKIP_WAITING` + `clients.claim` + limpeza de caches Workbox + reload somente após `controllerchange`), mensagens de progresso em tempo real e aviso pós-recarga `✅ Aplicação atualizada com sucesso.`.

## Pendências
- **09/12/2026:** Testar os scripts PowerShell em Windows (especialmente `scripts/medir-sprites.ps1`).
- **09/12/2026:** Validar em controle físico real (Xbox, PlayStation e Nintendo) a vibração e o mapeamento de todos os botões.
- **09/12/2026:** Testar instalação PWA real em Android (Chrome) e iPhone (Safari) quando o Filipe aprovar o deploy.

## Preferências do Filipe
- **09/12/2026:** Comunicação em português do Brasil, curta, objetiva e sem jargão desnecessário.
- **09/12/2026:** Sempre apresentar opções curtas com a recomendada primeiro antes de baixar pacotes ou alterar direção.
- **09/12/2026:** Botões de controle na tela limpos, exibindo apenas os símbolos/ícones do console escolhido.
- **09/12/2026:** Nunca publicar, fazer deploy, merge ou gerar custo sem autorização expressa.
