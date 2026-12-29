import { useEffect, useRef, useState } from 'react';
import { Modal } from './Modal.jsx';
import { Icon } from './Icon.jsx';
import { getClientId, renderGoogleButton } from '../lib/google.js';

export function makeDemoUser() {
  return {
    uid: 'demo:local',
    name: 'Visitante',
    email: null,
    picture: null,
    provider: 'demo',
    demo: true,
    signedInAt: new Date().toISOString(),
  };
}

export function AuthDialog({ open, onClose, onAuthenticated, message }) {
  const clientId = getClientId();
  const googleSlot = useRef(null);
  const [error, setError] = useState('');
  const [googleState, setGoogleState] = useState(clientId ? 'loading' : 'unconfigured');

  useEffect(() => {
    if (!open) return undefined;
    setError('');
    if (!clientId) {
      setGoogleState('unconfigured');
      return undefined;
    }
    let cancelled = false;
    setGoogleState('loading');
    const timer = window.setTimeout(() => {
      if (!googleSlot.current) return;
      renderGoogleButton(googleSlot.current, clientId, (user, err) => {
        if (cancelled) return;
        if (err) {
          setError(err.message || 'Não foi possível validar a conta Google.');
          return;
        }
        onAuthenticated(user);
      })
        .then(() => {
          if (!cancelled) setGoogleState('ready');
        })
        .catch((err) => {
          if (cancelled) return;
          setGoogleState('error');
          setError(err.message || 'Falha ao carregar o login do Google.');
        });
    }, 30);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, clientId, onAuthenticated]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Entrar na DualDev"
      description="Seu progresso fica salvo apenas neste navegador, separado por conta."
      size="sm"
    >
      {message ? (
        <p className="auth-notice auth-notice-info">
          <Icon name="Lock" size={16} />
          <span>{message}</span>
        </p>
      ) : null}

      <div className="auth-google-area">
        {clientId ? (
          <>
            <div ref={googleSlot} className="auth-google-slot" aria-live="polite" />
            {googleState === 'loading' ? <p className="auth-hint">Carregando a entrada segura do Google…</p> : null}
          </>
        ) : (
          <div className="auth-notice auth-notice-warn">
            <Icon name="Info" size={17} />
            <div>
              <strong>Login com Google não configurado</strong>
              <p>
                Defina <code className="inline-code">VITE_GOOGLE_CLIENT_ID</code> no arquivo <code className="inline-code">.env</code> e
                autorize a origem no Google Cloud Console. Sem isso, use o modo demonstração.
              </p>
            </div>
          </div>
        )}
        {error ? (
          <p className="auth-error" role="alert">
            <Icon name="CircleX" size={16} />
            <span>{error}</span>
          </p>
        ) : null}
        {googleState === 'error' && clientId ? (
          <p className="auth-hint">Você ainda pode explorar tudo no modo demonstração abaixo.</p>
        ) : null}
      </div>

      <div className="auth-divider"><span>ou</span></div>

      <button type="button" className="btn btn-primary btn-block" onClick={() => onAuthenticated(makeDemoUser())}>
        <Icon name="Play" size={17} />
        Entrar em modo demonstração
      </button>
      <p className="auth-hint">
        No modo demonstração, o perfil fica salvo somente neste dispositivo e não há vínculo com uma conta Google real.
      </p>
    </Modal>
  );
}
