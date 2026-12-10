---
name: proteger-producao
description: O que não pode ser removido e como enviar por branch sem gravar direto na main.
---

# Skill: Proteger Produção

## Regras de Proteção
- **Itens Intocáveis**:
  - Login único: `src/sso.ts`, rotas `/sso/iniciar` e `/sso/retorno`, `vercel.json`.
  - Save na nuvem: `src/cloudSave.ts`, `src/game/mergeProgress.ts`, eventos `zaqueu:save`, `zaqueu:reset`, `zaqueu:progress`.
  - Build info: `__BUILD_TIME__` e `__BUILD_SHA__` no `vite.config.ts`, `src/build-info.d.ts`, `src/components/BuildInfo.tsx`.
  - Chaves do localStorage prefixadas com `zaqueu_`.
  - Dependência `firebase`, `LICENSE`, `LICENCA.md`, `CREDITS.md`.
- **Fluxo de Deploy**:
  - A branch `main` é protegida. Nunca tente gravar direto nela.
  - Envie alterações por branch secundária para revisão e testes antes de publicar.
