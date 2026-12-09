# GDD — Zaqueu: Os Telhados de Jericó

## 1. Visão Geral
- **Título:** Zaqueu: Os Telhados de Jericó
- **Gênero:** Plataforma 2D de Parkour e Furtividade (Pixel Art)
- **Plataforma alvo:** Web / PWA (Desktop, Tablet e Celular em formato console portátil)
- **Referências:** Bíblia (Lucas 19:1–10), *Assassin's Creed* (escalada, furtividade, feno, distração) e *Aladdin SNES* (toldos elásticos, telhados, ritmo ágil)
- **Resolução virtual:** `240×160` escalada em inteiro `3×` para `720×480` (`image-rendering: pixelated`)

## 2. História e Arco (12 Fases)
Zaqueu, chefe dos publicanos em Jericó e homem de pequena estatura, ouve que Jesus está atravessando a cidade. Para vencer o bloqueio dos soldados romanos e a multidão nas ruas, ele cruza os mercados e telhados até alcançar o grande sicômoro na praça final.

| Fase | Nome | Clima | Destaque de Gameplay |
| --- | --- | --- | --- |
| 01 | A Coletoria de Jericó | Amanhecer | Introdução guiada: correr, pular, toldo, escalar, distrair com pedra e esconder |
| 02 | As Vielas do Mercado | Manhã | Toldos coloridos em sequência sobre patrulhas romanas |
| 03 | Os Telhados dos Oleiros | Manhã | Escalada vertical de oficinas e guardas no alto dos telhados |
| 04 | O Pátio da Guarnição | Meio-dia | Muros sólidos bloqueando cones de visão e furtividade agachada |
| 05 | O Aqueduto de Herodes | Meio-dia | Arcos monumentais de calcário com rota alta e rota baixa |
| 06 | Os Jardins de Bálsamo | Tarde | Introdução dos arqueiros de vigia com holofote móvel |
| 07 | O Bazar das Especiarias | Tarde | Cadeias aéreas de toldos estilo *Aladdin SNES* |
| 08 | As Torres da Muralha Norte | Entardecer | Escalada vertical de torres altas e saltos de fé no feno |
| 09 | Os Armazéns do Tributo | Entardecer | Furtividade densa entre pilares, barris e vigias rápidos |
| 10 | A Avenida das Palmeiras | Pôr do sol | Corrida acrobática ao pôr do sol rumo ao clamor da cidade |
| 11 | A Multidão no Portão Sul | Pôr do sol | Multidão bloqueando a via baixa e escolta romana reforçada |
| 12 | O Sicômoro e o Encontro com Jesus | Pôr do sol | Cordão final, escalada do grande sicômoro e cena ilustrada (Lucas 19:1–10) |

## 3. Core Loop
1. **Observar** patrulhas romanas, arqueiros, toldos, treliças e esconderijos.
2. **Escolher rota** (alta pelos telhados/toldos ou furtiva usando feno, ânforas e pedras de distração).
3. **Executar parkour/furtividade**, coletando dracmas opcionais e ativando o marco seguro (checkpoint).
4. **Alcançar o Arco da Cidade** (Fases 1–11) ou **o galho mais alto do Sicômoro** (Fase 12).

## 4. Controles e Console Portátil
A página adota o layout de console portátil com seletor de estilo **Nintendo**, **PlayStation** e **Xbox** (suporte a toque, mouse, teclado e Web Gamepad API com vibração):

| Ação | Xbox | PlayStation | Nintendo | Teclado |
| --- | --- | --- | --- | --- |
| Mover / Escalar | D-Pad / Analógico | D-Pad / Analógico | D-Pad / Analógico | WASD / Setas |
| Pular / Confirmar | A | ✕ | B | Espaço / Z |
| Jogar Pedra (distrair) | Y | △ | Y | Y / F |
| Esconder / Sair | X | □ | X | E / X |
| Agachar (Furtivo) | B / LB / ↓ | ○ / L1 / ↓ | A / L / ↓ | Shift / C / ↓ |
| Rolamento Rápido (Dash) | RB | R1 | R | Q / K |
| Seletor de Fases / Menu | View / Menu | Share / Options | − / + | Esc / P / R |

## 5. Progressão e Persistência
- Salvamento local em `localStorage` (`zaqueu_jerico_progress_v1`): fases concluídas, melhor tempo, moedas coletadas e menor número de alertas.
- Preferência do estilo de gamepad salva em `localStorage` (`zaqueu_gamepad_theme_v1`).
- Todas as 12 fases acessíveis no seletor para permitir progressão linear ou teste direto.

## 6. Direção de Arte e Áudio
- Sprites e tilesets base do pacote *Shattered Pixel Dungeon* (GPL-3.0, registrados em `CREDITS.md`), combinados com elementos autorais de Jericó (céus dinâmicos, palmeiras, toldos listrados, estandartes, braseiros, sicômoro e cena final ilustrada em 6 páginas).
- Áudio retrô sintetizado via Web Audio API (passos, salto, impulso de toldo, escalada, pedra quicando, rolamento, alerta, checkpoint e vitória).
