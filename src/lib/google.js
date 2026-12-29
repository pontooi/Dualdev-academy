// Google Identity Services helpers. All authentication happens in the browser,
// so the token signature is NOT verified here — see README for the security note.

export const GOOGLE_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

export function getClientId() {
  return String(import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '').trim();
}

export function decodeJwt(token) {
  const parts = String(token ?? '').split('.');
  if (parts.length !== 3) throw new Error('Token inválido.');
  const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

/** Validates claims that can be checked client-side: issuer, audience, expiry, e-mail verificado. */
export function validateGoogleClaims(claims, clientId, nowMs = Date.now()) {
  if (!claims || typeof claims !== 'object') throw new Error('Credencial sem dados.');
  const validIssuer = claims.iss === 'accounts.google.com' || claims.iss === 'https://accounts.google.com';
  if (!validIssuer) throw new Error('Emissor da credencial não é o Google.');
  if (!clientId || claims.aud !== clientId) throw new Error('A credencial não pertence a este aplicativo.');
  if (typeof claims.exp !== 'number' || claims.exp * 1000 <= nowMs) throw new Error('A credencial expirou. Tente entrar novamente.');
  if (!claims.sub || !claims.email) throw new Error('A credencial não traz identificador e e-mail.');
  if (claims.email_verified === false) throw new Error('O e-mail da conta Google não está verificado.');
  return {
    uid: `google:${claims.sub}`,
    name: claims.name || claims.email.split('@')[0],
    email: claims.email,
    picture: claims.picture || null,
    provider: 'google',
    signedInAt: new Date(nowMs).toISOString(),
  };
}

export function credentialToUser(credential, clientId) {
  const claims = decodeJwt(credential);
  return validateGoogleClaims(claims, clientId);
}

let scriptPromise = null;

export function loadGoogleScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('Sem navegador.'));
  if (window.google?.accounts?.id) return Promise.resolve(window.google);
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GOOGLE_SCRIPT_SRC}"]`);
    const script = existing || document.createElement('script');
    const timer = setTimeout(() => reject(new Error('Tempo esgotado ao carregar o Google Identity Services. Verifique a conexão.')), 10000);
    script.addEventListener('load', () => {
      clearTimeout(timer);
      if (window.google?.accounts?.id) resolve(window.google);
      else reject(new Error('O script do Google carregou, mas a API não ficou disponível.'));
    });
    script.addEventListener('error', () => {
      clearTimeout(timer);
      reject(new Error('Não foi possível carregar o script do Google (rede ou bloqueador de conteúdo).'));
    });
    if (!existing) {
      script.src = GOOGLE_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  });
  scriptPromise.catch(() => {
    scriptPromise = null;
  });
  return scriptPromise;
}

export async function renderGoogleButton(element, clientId, onCredential) {
  const google = await loadGoogleScript();
  google.accounts.id.initialize({
    client_id: clientId,
    callback: (response) => {
      try {
        onCredential(credentialToUser(response.credential, clientId));
      } catch (error) {
        onCredential(null, error);
      }
    },
    auto_select: false,
    cancel_on_tap_outside: true,
  });
  google.accounts.id.renderButton(element, {
    type: 'standard',
    theme: 'outline',
    size: 'large',
    shape: 'rectangular',
    text: 'signin_with',
    locale: 'pt-BR',
    width: Math.min(400, Math.max(240, element.clientWidth || 300)),
  });
}
