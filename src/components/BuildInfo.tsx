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
  convidado: 'Convidado: o progresso não é salvo. Entre com a conta para salvar.',
  sincronizando: 'Salvando o progresso na conta...',
  nuvem: 'Progresso salvo na conta.',
  erro: 'Sem acesso à internet agora. O progresso não foi salvo; tento de novo quando a conexão voltar.',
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
