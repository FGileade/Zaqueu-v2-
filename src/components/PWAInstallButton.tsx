import React, { useEffect, useState } from 'react';
import { Download, WifiOff } from 'lucide-react';
import { abrirInstalador, jogoInstalado, observarInstalacao } from '../gileade';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const openInstaller = () => abrirInstalador({ nome: 'Zaqueu: Os Telhados de Jericó', icone: '/pwa-192x192.png' });

export function useInstalled(): boolean {
  const [installed, setInstalled] = useState(jogoInstalado);
  useEffect(() => observarInstalacao(() => setInstalled(jogoInstalado())), []);
  return installed;
}

/** Abre a tela de instalação da Gileade Games. Some quando o jogo já está instalado. */
export const PWAInstallButton: React.FC = () => {
  if (useInstalled()) return null;
  return (
    <button
      type="button"
      onClick={openInstaller}
      aria-label="Instalar o jogo"
      className="inline-flex min-h-[36px] sm:min-h-[40px] items-center gap-1 rounded-lg border border-[#e8b24f]/75 bg-[#e8b24f]/15 px-2.5 text-[10px] sm:text-[11px] font-semibold text-[#f5cf72] hover:bg-[#e8b24f]/25 transition-colors cursor-pointer whitespace-nowrap shrink-0"
    >
      <Download className="h-3.5 w-3.5" />
      <span>Instalar</span>
    </button>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-3 left-3 z-50 flex items-center gap-2 rounded-md border border-[#e8b24f]/50 bg-[#1a130c]/95 px-3 py-1.5 text-xs font-medium text-[#f5d58c] shadow-lg backdrop-blur-sm">
      <WifiOff className="h-3.5 w-3.5 text-[#e8b24f]" />
      <span>Offline</span>
    </div>
  );
};
