import { useSyncExternalStore } from 'react';
import { getCloudStatus, subscribeCloudStatus } from '../cloudSave';

const publicado = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  dateStyle: 'short',
  timeStyle: 'short',
})
  .format(new Date(__BUILD_TIME__))
  .replace(', ', ' às ');

const SAVE = {
  local: 'Progresso salvo só neste aparelho.',
  sincronizando: 'Sincronizando o progresso...',
  nuvem: 'Progresso salvo na nuvem.',
  erro: 'Sem acesso à nuvem agora. O progresso segue salvo neste aparelho.',
};

export function BuildInfo() {
  const status = useSyncExternalStore(subscribeCloudStatus, getCloudStatus);
  return (
    <div className="text-xs font-medium text-white">
      <p>
        Versão publicada em {publicado}
        {__BUILD_SHA__ && ` · ${__BUILD_SHA__}`}
      </p>
      <p>{SAVE[status]}</p>
    </div>
  );
}
