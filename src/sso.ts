// Login único com a Gileade Games (PKCE S256). Sem conta, o jogo segue como visitante.
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithCustomToken, signOut } from 'firebase/auth';

const PLATAFORMA = 'https://gileadegames.vercel.app';
const GAME = 'zaqueu';

// Configuração web pública do Firebase (não é segredo).
export const app = initializeApp({
  apiKey: 'AIzaSyC6SMspgxrR9dgH0JjctdH0NDLzb0Ig-Ig',
  authDomain: 'gileadegameshub.firebaseapp.com',
  projectId: 'gileadegameshub',
  appId: '1:1046949586668:web:a448c78d2cfaaadaa9a7c9',
});
export const auth = getAuth(app);

const base64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const aleatorio = () => base64url(crypto.getRandomValues(new Uint8Array(32)));
const redirectUri = () => `${location.origin}/sso/retorno`;

export async function iniciarLogin() {
  const state = aleatorio();
  const verifier = aleatorio();
  sessionStorage.setItem('gge_sso_state', state);
  sessionStorage.setItem('gge_sso_verifier', verifier);
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const query = new URLSearchParams({
    game: GAME,
    redirect_uri: redirectUri(),
    state,
    code_challenge: base64url(new Uint8Array(hash)),
    code_challenge_method: 'S256',
  });
  location.replace(`${PLATAFORMA}/api/sso/authorize?${query}`);
}

async function concluirLogin() {
  const query = new URLSearchParams(location.search);
  const code = query.get('code');
  const state = query.get('state');
  history.replaceState(null, '', '/');
  const esperado = sessionStorage.getItem('gge_sso_state');
  const verifier = sessionStorage.getItem('gge_sso_verifier');
  sessionStorage.removeItem('gge_sso_state');
  sessionStorage.removeItem('gge_sso_verifier');
  if (!code || !verifier || !state || state !== esperado) return;
  const res = await fetch(`${PLATAFORMA}/api/sso/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, code_verifier: verifier, game: GAME, redirect_uri: redirectUri() }),
  });
  if (!res.ok) return;
  const data: { customToken?: string } = await res.json();
  if (data.customToken) await signInWithCustomToken(auth, data.customToken);
}

/** Botão discreto com o nome da conta e "Sair". Só aparece para quem entrou. */
function mostrarConta() {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.style.cssText =
    'position:fixed;left:50%;bottom:6px;transform:translateX(-50%);z-index:50;padding:6px 14px;border-radius:999px;border:1px solid #93c5fd;background:#040c1f;color:#fff;font:600 13px system-ui;cursor:pointer';
  botao.hidden = true;
  botao.onclick = () => void signOut(auth);
  document.body.appendChild(botao);
  onAuthStateChanged(auth, (user) => {
    botao.hidden = !user;
    botao.textContent = user ? `${user.displayName ?? user.email ?? 'Conta Gileade'} · Sair` : '';
  });
}

/** Termina quando o retorno do login (se houver) foi tratado. */
export let ssoPronto: Promise<void> = Promise.resolve();

export function initSso() {
  mostrarConta();
  if (location.pathname === '/sso/iniciar') {
    // Já conectado: não repete o login.
    void auth.authStateReady().then(() => {
      if (auth.currentUser) history.replaceState(null, '', '/');
      else return iniciarLogin();
    });
  } else if (location.pathname === '/sso/retorno') {
    ssoPronto = concluirLogin().catch(() => {});
  }
}
