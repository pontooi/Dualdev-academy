import { useEffect, useRef, useState } from 'react';
import { useLearn } from '../state/LearnContext.jsx';
import { Icon } from './Icon.jsx';
import { FontSizeControls } from './FontSizeControls.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';
import { levelInfo } from '../lib/gamification.js';

export function BrandMark({ size = 'md' }) {
  return (
    <span className={`brand-mark brand-mark-${size}`} aria-hidden="true">
      <svg viewBox="0 0 32 32" width="100%" height="100%" focusable="false">
        <rect width="32" height="32" rx="8" fill="currentColor" />
        <g fill="none" stroke="var(--brand-slash, var(--accent-bright))" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 11 6 16l6 5" />
          <path d="M18.5 9.5l-5 13" />
          <path d="M20 11l6 5-6 5" />
        </g>
      </svg>
    </span>
  );
}

export function BrandWord({ light = false }) {
  return (
    <span className={`brand-word ${light ? 'brand-word-light' : ''}`}>
      <BrandMark />
      <span className="brand-text">
        <strong>DualDev</strong>
        <small>Academy</small>
      </span>
    </span>
  );
}

const NAV_ITEMS = [
  { path: '/painel', label: 'Painel', icon: 'LayoutDashboard' },
  { path: '/trilhas', label: 'Trilhas', icon: 'Library' },
  { path: '/playground', label: 'Playground', icon: 'Terminal' },
  { path: '/snippets', label: 'Snippets', icon: 'Braces' },
  { path: '/progresso', label: 'Progresso', icon: 'ChartBar' },
  { path: '/configuracoes', label: 'Configurações', icon: 'Settings' },
  { path: '/privacidade', label: 'Privacidade', icon: 'ShieldCheck' },
];

const TITLES = {
  painel: 'Painel',
  trilhas: 'Trilhas',
  trilha: 'Detalhe da trilha',
  aula: 'Aula',
  exercicio: 'Exercício',
  playground: 'Playground',
  snippets: 'Snippets',
  progresso: 'Progresso',
  configuracoes: 'Configurações',
  privacidade: 'Privacidade e dados',
};

export function AppShell({ route, children }) {
  const { user, progress, fontScale, changeFontScale, signOut } = useLearn();
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.matchMedia('(max-width: 980px)').matches : false));
  const menuButtonRef = useRef(null);
  const sidebarRef = useRef(null);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 980px)');
    const onChange = (event) => {
      setIsMobile(event.matches);
      if (!event.matches) setOpen(false);
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [route.path]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    sidebarRef.current?.querySelector('a, button')?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const level = levelInfo(progress.xp);
  const section = route.segments[0] || 'painel';
  const pageTitle = section === 'trilha' ? 'Trilha' : section === 'aula' ? 'Aula' : section === 'exercicio' ? 'Exercício' : TITLES[section] || 'Painel';
  const initials = String(user?.name || 'D').trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('');
  const sidebarHidden = isMobile && !open;

  return (
    <div className={`app-frame ${open ? 'sidebar-open' : ''}`}>
      <a
        className="skip-link"
        href="#conteudo"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('conteudo')?.focus();
        }}
      >
        Pular para o conteúdo
      </a>

      <aside
        ref={sidebarRef}
        id="app-sidebar"
        className="sidebar"
        aria-label="Navegação principal"
        inert={sidebarHidden}
      >
        <div className="sidebar-head">
          <a className="sidebar-brand" href="#/painel" aria-label="DualDev Academy — ir para o painel">
            <BrandWord light />
          </a>
          <button type="button" className="icon-btn sidebar-close" onClick={() => { setOpen(false); menuButtonRef.current?.focus(); }} aria-label="Fechar menu de navegação">
            <Icon name="X" />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Seções da plataforma">
          <span className="sidebar-label">Estudar</span>
          {NAV_ITEMS.slice(0, 4).map((item) => {
            const active = section === item.path.slice(1);
            return (
              <a key={item.path} href={`#${item.path}`} className={`nav-item ${active ? 'is-active' : ''}`} aria-current={active ? 'page' : undefined}>
                <Icon name={item.icon} size={18} />
                <span>{item.label}</span>
              </a>
            );
          })}
          <span className="sidebar-label">Você</span>
          {NAV_ITEMS.slice(4).map((item) => {
            const active = section === item.path.slice(1);
            return (
              <a key={item.path} href={`#${item.path}`} className={`nav-item ${active ? 'is-active' : ''}`} aria-current={active ? 'page' : undefined}>
                <Icon name={item.icon} size={18} />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <div className="sidebar-level">
            <div className="sidebar-level-row">
              <span>Nível {level.level}</span>
              <span>{progress.xp} XP</span>
            </div>
            <div className="sidebar-level-track" aria-hidden="true">
              <span style={{ width: `${level.progress}%` }} />
            </div>
            <span className="sidebar-level-title">{level.title}</span>
          </div>
          <div className="sidebar-user">
            <span className="avatar" aria-hidden="true">
              {user?.picture ? <img src={user.picture} alt="" referrerPolicy="no-referrer" /> : initials}
            </span>
            <span className="sidebar-user-text">
              <strong>{user?.name || 'Estudante'}</strong>
              <small>{user?.provider === 'demo' ? 'Modo demonstração' : 'Conta Google'}</small>
            </span>
            <button type="button" className="icon-btn icon-btn-dark" onClick={signOut} aria-label="Sair da conta" title="Sair">
              <Icon name="LogOut" size={17} />
            </button>
          </div>
        </div>
      </aside>

      {open && isMobile ? <button type="button" className="sidebar-overlay" aria-label="Fechar menu" onClick={() => setOpen(false)} tabIndex={-1} /> : null}

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              ref={menuButtonRef}
              type="button"
              className="icon-btn topbar-menu"
              onClick={() => setOpen(true)}
              aria-label="Abrir menu de navegação"
              aria-controls="app-sidebar"
              aria-expanded={open}
            >
              <Icon name="Menu" />
            </button>
            <span className="topbar-title">{pageTitle}</span>
          </div>
          <div className="topbar-right">
            <span className="topbar-xp" title="Experiência acumulada">
              <Icon name="Zap" size={15} /> {progress.xp} XP
            </span>
            <ThemeToggle />
            <FontSizeControls scale={fontScale} onChange={changeFontScale} compact />
            <span className="topbar-avatar avatar" aria-hidden="true">
              {user?.picture ? <img src={user.picture} alt="" referrerPolicy="no-referrer" /> : initials}
            </span>
          </div>
        </header>
        <main id="conteudo" className="page" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
