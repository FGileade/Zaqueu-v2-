import fs from 'fs';
import path from 'path';

const requiredFiles = [
  'src/sso.ts',
  'src/cloudSave.ts',
  'src/game/mergeProgress.ts',
  'src/components/BuildInfo.tsx',
  'src/build-info.d.ts',
  'vercel.json',
  'LICENSE',
  'LICENCA.md',
  'CREDITS.md',
];

let hasError = false;

for (const file of requiredFiles) {
  const fullPath = path.resolve(process.cwd(), file);
  if (!fs.existsSync(fullPath)) {
    console.error(`❌ ERRO: Arquivo protegido ausente: ${file}`);
    hasError = true;
  }
}

// Check vite.config.ts for __BUILD_TIME__
const viteConfigPath = path.resolve(process.cwd(), 'vite.config.ts');
if (fs.existsSync(viteConfigPath)) {
  const content = fs.readFileSync(viteConfigPath, 'utf8');
  if (!content.includes('__BUILD_TIME__')) {
    console.error(`❌ ERRO: __BUILD_TIME__ ausente em vite.config.ts`);
    hasError = true;
  }
} else {
  console.error(`❌ ERRO: vite.config.ts não encontrado`);
  hasError = true;
}

// Check levels.ts / settings.ts / cloudSave.ts for zaqueu_jerico_progress_v1
const levelsPath = path.resolve(process.cwd(), 'src/game/levels.ts');
if (fs.existsSync(levelsPath)) {
  const content = fs.readFileSync(levelsPath, 'utf8');
  if (!content.includes('zaqueu_jerico_progress_v1')) {
    console.error(`❌ ERRO: Chave zaqueu_jerico_progress_v1 ausente em src/game/levels.ts`);
    hasError = true;
  }
} else {
  console.error(`❌ ERRO: src/game/levels.ts não encontrado`);
  hasError = true;
}

if (hasError) {
  console.error('\n🚨 Verificação de itens protegidos FALHOU. Corrija os itens acima antes de prosseguir.');
  process.exit(1);
} else {
  console.log('✅ Todos os arquivos e chaves protegidas foram verificados com sucesso!');
  process.exit(0);
}
