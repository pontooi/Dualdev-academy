import { useEffect, useRef, useState } from 'react';
import { useLearn } from '../state/LearnContext.jsx';
import { Icon } from '../components/Icon.jsx';
import { THEME_PRESETS, FONT_STYLES, getThemePreset, getFontStyle } from '../lib/themes.js';
import { useTheme, setTheme, useFontStyle, setFontStyle } from '../lib/theme.js';

const NAME_MAX = 60;
const AVATAR_SIZE = 256;
const MAX_AVATAR_BYTES = 12 * 1024 * 1024;

function initialsFor(name) {
  return String(name || 'D').trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'D';
}

function normalizeName(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
}

function processAvatarFile(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Escolha um arquivo de imagem (JPG, PNG, WebP ou similar).'));
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      reject(new Error('A imagem passa de 12 MB. Escolha uma foto menor.'));
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      const width = image.naturalWidth;
      const height = image.naturalHeight;
      if (!width || !height) {
        reject(new Error('Não foi possível ler as dimensões da imagem.'));
        return;
      }
      const side = Math.min(width, height);
      const canvas = document.createElement('canvas');
      canvas.width = AVATAR_SIZE;
      canvas.height = AVATAR_SIZE;
      const context = canvas.getContext('2d');
      if (!context) {
        reject(new Error('Seu navegador não conseguiu processar a imagem.'));
        return;
      }
      context.imageSmoothingQuality = 'high';
      context.drawImage(image, (width - side) / 2, (height - side) / 2, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
      const dataUrl = canvas.toDataURL('image/webp', 0.85);
      if (dataUrl.length > 900000) {
        reject(new Error('A imagem ficou grande demais depois de processada.'));
        return;
      }
      resolve(dataUrl);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não foi possível abrir essa imagem. Tente JPG, PNG ou WebP.'));
    };
    image.src = url;
  });
}

function ThemeCard({ preset, active, onSelect }) {
  const swatchStyle = {
    '--preview-bg': preset.colors.bg,
    '--preview-surface': preset.colors.surface,
    '--preview-accent': preset.colors.accent,
    '--preview-ink': preset.colors.ink,
  };
  return (
    <button
      type="button"
      className={`theme-card ${active ? 'is-active' : ''}`}
      aria-pressed={active}
      onClick={() => onSelect(preset.id)}
    >
      <span className="theme-preview" style={swatchStyle} aria-hidden="true">
        <span className="theme-preview-bar">
          <i /><i /><i />
        </span>
        <span className="theme-preview-body">
          <span className="theme-preview-line is-strong" />
          <span className="theme-preview-line" />
          <span className="theme-preview-line is-short" />
          <span className="theme-preview-pill" />
        </span>
      </span>
      <span className="theme-card-copy">
        <span className="theme-card-title">
          <strong>{preset.name}</strong>
          {active ? <span className="theme-card-check"><Icon name="Check" size={14} /></span> : null}
        </span>
        <small>{preset.description}</small>
      </span>
    </button>
  );
}

function FontCard({ font, active, onSelect }) {
  return (
    <button
      type="button"
      className={`font-card ${active ? 'is-active' : ''}`}
      aria-pressed={active}
      onClick={() => onSelect(font.id)}
    >
      <span className="font-sample" style={{ fontFamily: font.sampleFamily }} aria-hidden="true">
        {font.sample}
      </span>
      <span className="font-card-copy">
        <span className="theme-card-title">
          <strong>{font.name}</strong>
          {active ? <span className="theme-card-check"><Icon name="Check" size={14} /></span> : null}
        </span>
        <small>{font.description}</small>
      </span>
    </button>
  );
}

export function SettingsPage() {
  const { user, updateName, updateAvatar, track } = useLearn();
  const theme = useTheme();
  const fontStyle = useFontStyle();
  const activeTheme = getThemePreset(theme);
  const activeFont = getFontStyle(fontStyle);
  const [name, setName] = useState(user?.name || '');
  const [error, setError] = useState('');
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState('');
  const avatarInputRef = useRef(null);

  useEffect(() => {
    setName(user?.name || '');
  }, [user?.name]);

  const normalized = normalizeName(name);
  const savedName = user?.name || '';
  const dirty = normalized !== savedName;

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = updateName(name);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');
    setName(result.name);
  };

  const handleAvatarFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setAvatarBusy(true);
    setAvatarError('');
    try {
      const dataUrl = await processAvatarFile(file);
      const result = updateAvatar(dataUrl);
      if (!result.ok) setAvatarError(result.error);
    } catch (err) {
      setAvatarError(err.message || 'Não foi possível usar essa imagem.');
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleAvatarRemove = () => {
    setAvatarError('');
    const result = updateAvatar(null);
    if (!result.ok) setAvatarError(result.error);
  };

  const handleTheme = (id) => {
    setTheme(id);
    track('preferences.theme', { theme: id });
  };

  const handleFont = (id) => {
    setFontStyle(id);
    track('preferences.font_style', { fontStyle: id });
  };

  const lightThemes = THEME_PRESETS.filter((preset) => preset.mode === 'light');
  const darkThemes = THEME_PRESETS.filter((preset) => preset.mode === 'dark');

  return (
    <div className="page-stack settings-page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Configurações</p>
          <h1>Deixe a plataforma com a sua cara.</h1>
          <p className="page-lead">
            Altere o nome do perfil, escolha um tema entre presets prontos e troque a fonte de todo o site. As preferências ficam
            salvas somente neste navegador.
          </p>
        </div>
      </header>

      <section className="panel" aria-labelledby="profile-settings-title">
        <div className="panel-head">
          <h2 id="profile-settings-title">Perfil</h2>
          <span className="chip chip-muted">{user?.provider === 'demo' ? 'Modo demonstração' : 'Conta Google'}</span>
        </div>
        <p className="panel-intro">Escolha uma foto e o nome que aparecem no painel, na barra lateral e nas saudações.</p>
        <div className="settings-profile">
          <div className="settings-avatar-panel">
            <span className="avatar settings-avatar" aria-hidden="true">
              {user?.picture ? <img src={user.picture} alt="" referrerPolicy="no-referrer" /> : initialsFor(name || user?.name)}
            </span>
            <input
              ref={avatarInputRef}
              id="profile-avatar-input"
              type="file"
              accept="image/*"
              className="sr-only"
              tabIndex={-1}
              onChange={handleAvatarFile}
              disabled={avatarBusy}
            />
            <div className="settings-avatar-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => avatarInputRef.current?.click()}
                disabled={avatarBusy}
              >
                <Icon name="Upload" size={15} /> {avatarBusy ? 'Processando…' : user?.picture ? 'Trocar foto' : 'Escolher foto'}
              </button>
              {user?.picture ? (
                <button type="button" className="btn btn-ghost btn-sm" onClick={handleAvatarRemove} disabled={avatarBusy}>
                  Remover foto
                </button>
              ) : null}
            </div>
            <p className="settings-avatar-note" role="note">
              <Icon name="Info" size={15} />
              <span>Ao escolher uma foto, o navegador vai pedir acesso à sua galeria/arquivos. A imagem é recortada em quadrado e salva somente neste navegador.</span>
            </p>
            {avatarError ? (
              <p className="settings-error settings-avatar-error" role="alert">
                <Icon name="CircleX" size={15} /> {avatarError}
              </p>
            ) : null}
          </div>

          <form className="settings-profile-fields" onSubmit={handleSubmit}>
            <label className="settings-field" htmlFor="profile-name">
              <span>Nome do perfil</span>
              <input
                id="profile-name"
                className="settings-input"
                type="text"
                value={name}
                maxLength={NAME_MAX}
                autoComplete="name"
                placeholder="Como você quer ser chamado?"
                onChange={(event) => {
                  setName(event.target.value);
                  if (error) setError('');
                }}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={error ? 'profile-name-error' : 'profile-name-hint'}
              />
            </label>
            <div className="settings-profile-actions">
              <button type="submit" className="btn btn-primary" disabled={!dirty || !normalized}>
                <Icon name="Save" size={16} /> Salvar nome
              </button>
              <span className="settings-hint" id="profile-name-hint">
                {user?.email ? user.email : 'Até 60 caracteres.'}
              </span>
            </div>
            {error ? (
              <p className="settings-error" id="profile-name-error" role="alert">
                <Icon name="CircleX" size={15} /> {error}
              </p>
            ) : null}
          </form>
        </div>
      </section>

      <section className="panel" aria-labelledby="theme-settings-title">
        <div className="panel-head">
          <h2 id="theme-settings-title">Tema do site</h2>
          <span className="chip chip-accent">{activeTheme.name}</span>
        </div>
        <p className="panel-intro">
          O tema muda as cores de todo o site, inclusive do editor de código. Escolha um preset pronto abaixo; o botão de sol/lua no
          topo continua alternando entre claro e escuro.
        </p>
        <div className="theme-groups">
          <div>
            <h3 className="settings-group-title">Temas claros</h3>
            <div className="theme-grid">
              {lightThemes.map((preset) => (
                <ThemeCard key={preset.id} preset={preset} active={theme === preset.id} onSelect={handleTheme} />
              ))}
            </div>
          </div>
          <div>
            <h3 className="settings-group-title">Temas escuros</h3>
            <div className="theme-grid">
              {darkThemes.map((preset) => (
                <ThemeCard key={preset.id} preset={preset} active={theme === preset.id} onSelect={handleTheme} />
              ))}
            </div>
          </div>
        </div>
        <p className="settings-live" aria-live="polite">Tema atual: {activeTheme.name} ({activeTheme.mode === 'dark' ? 'escuro' : 'claro'}).</p>
      </section>

      <section className="panel" aria-labelledby="font-settings-title">
        <div className="panel-head">
          <h2 id="font-settings-title">Estilo da fonte</h2>
          <span className="chip chip-accent">{activeFont.name}</span>
        </div>
        <p className="panel-intro">
          A fonte escolhida muda todos os textos do site: títulos, botões, aulas, exercícios e editor de código. O tamanho das letras
          continua controlado pelo A−/A+ no topo.
        </p>
        <div className="font-grid">
          {FONT_STYLES.map((font) => (
            <FontCard key={font.id} font={font} active={fontStyle === font.id} onSelect={handleFont} />
          ))}
        </div>
        <p className="settings-live" aria-live="polite">Fonte atual: {activeFont.name}.</p>
      </section>

      <section className="panel settings-note" aria-labelledby="settings-storage-title">
        <div className="panel-head">
          <h2 id="settings-storage-title">Onde isso fica salvo</h2>
          <Icon name="Info" size={18} />
        </div>
        <p>
          Nome, tema e estilo de fonte são guardados no <code className="inline-code">localStorage</code> deste navegador, junto com
          suas outras preferências. Você pode apagá-los a qualquer momento em{' '}
          <a href="#/privacidade">Privacidade e dados</a>.
        </p>
      </section>
    </div>
  );
}
