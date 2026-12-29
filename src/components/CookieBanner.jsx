import { Icon } from './Icon.jsx';

export function CookieBanner({ consent, onChoose, onOpenPrivacy }) {
  if (consent) return null;
  return (
    <div className="cookie-banner" role="region" aria-label="Preferências de cookies e armazenamento local">
      <div className="cookie-copy">
        <Icon name="Cookie" size={19} />
        <p>
          <strong>Só armazenamento local.</strong> Usamos o navegador para salvar login, progresso e preferências. A telemetria de uso é
          opcional, fica neste dispositivo e nunca é enviada a servidores.
        </p>
      </div>
      <div className="cookie-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenPrivacy}>
          Entenda
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onChoose(false)}>
          Só o essencial
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => onChoose(true)}>
          Aceitar telemetria local
        </button>
      </div>
    </div>
  );
}
