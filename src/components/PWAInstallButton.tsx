import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        title="Instalar jogo no celular ou computador"
        aria-label="Instalar aplicativo"
        className="inline-flex min-h-[36px] sm:min-h-[40px] items-center gap-1 rounded-lg border border-[#e8b24f]/45 bg-[#e8b24f]/15 px-2.5 text-[10px] sm:text-[11px] font-semibold text-[#f5cf72] hover:bg-[#e8b24f]/25 transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Instalar</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          title="Como instalar no iPhone ou iPad"
          aria-label="Instalar no iOS"
          className="inline-flex min-h-[36px] sm:min-h-[40px] items-center gap-1 rounded-lg border border-[#e8b24f]/40 bg-[#e8b24f]/12 px-2.5 text-[10px] sm:text-[11px] font-semibold text-[#f5cf72] hover:bg-[#e8b24f]/22 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Instalar</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
            <div className="scroll-region max-h-[90dvh] w-full max-w-sm rounded-xl border border-[#4a3929] bg-[#18120d] p-5 text-[#f3e9d8] shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-[#fae8c7]">
                  Instalar no iOS
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Fechar"
                  className="flex h-9 w-9 items-center justify-center rounded-md text-[#a89580] hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-xs leading-relaxed text-[#d9cbb8]">
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#e8b24f]">1.</span>
                  <span>
                    Toque em <strong>Compartilhar</strong>{' '}
                    <Share className="inline h-3.5 w-3.5 text-[#e8b24f]" /> no Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-[#e8b24f]">2.</span>
                  <span>
                    Toque em <strong>Adicionar à Tela de Início</strong>.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 min-h-[44px] w-full rounded-md bg-[#e8b24f] py-2 text-xs font-semibold text-[#17110b] hover:bg-[#f3c46b] cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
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
