import { useEffect } from 'react';
import { ToastProvider } from './components/Toast.jsx';
import { LearnProvider, useLearn } from './state/LearnContext.jsx';
import { useHashRoute, navigate } from './lib/router.js';
import { AppShell, BrandWord } from './components/AppShell.jsx';
import { AuthDialog } from './components/AuthDialog.jsx';
import { CookieBanner } from './components/CookieBanner.jsx';
import { VlibrasWidget } from './components/VlibrasWidget.jsx';
import { FontSizeControls } from './components/FontSizeControls.jsx';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import { Icon } from './components/Icon.jsx';
import { Landing } from './pages/Landing.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { Tracks } from './pages/Tracks.jsx';
import { TrackPage } from './pages/TrackPage.jsx';
import { LessonPage } from './pages/LessonPage.jsx';
import { ExercisePage } from './pages/ExercisePage.jsx';
import { Playground } from './pages/Playground.jsx';
import { Snippets } from './pages/Snippets.jsx';
import { ProgressPage } from './pages/ProgressPage.jsx';
import { SettingsPage } from './pages/SettingsPage.jsx';
import { Privacy } from './pages/Privacy.jsx';

const PROTECTED_SECTIONS = new Set(['painel', 'trilhas', 'trilha', 'aula', 'exercicio', 'playground', 'snippets', 'progresso', 'configuracoes']);

function NotFound({ user }) {
  return (
    <div className="empty-state panel">
      <Icon name="Compass" size={30} />
      <h1>Página não encontrada</h1>
      <p>O endereço <code className="inline-code">#{'{'}...{'}'}</code> não existe na DualDev Academy.</p>
      <a className="btn btn-primary" href={user ? '#/painel' : '#/'}>{user ? 'Voltar ao painel' : 'Voltar ao início'}</a>
    </div>
  );
}

function PublicHeader({ onOpenPrivacy }) {
  const { user, openAuth, fontScale, changeFontScale } = useLearn();
  return (
    <header className="landing-header">
      <div className="landing-header-inner">
        <a href="#/" className="landing-brand" aria-label="DualDev Academy — início">
          <BrandWord />
        </a>
        <div className="landing-header-actions landing-header-actions-end">
          <ThemeToggle />
          <FontSizeControls scale={fontScale} onChange={changeFontScale} compact />
          {user ? (
            <a className="btn btn-primary btn-sm" href="#/painel">Ir para o painel</a>
          ) : (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => openAuth('', '/privacidade')}>Entrar</button>
          )}
        </div>
      </div>
    </header>
  );
}

function PublicPrivacy() {
  const { user } = useLearn();
  return (
    <div className="public-page">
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
      <PublicHeader />
      <main id="conteudo" className="public-main" tabIndex={-1}>
        <Privacy />
      </main>
      <footer className="landing-footer landing-footer-slim">
        <div className="section-inner footer-note">
          <span>DualDev Academy · privacidade e dados locais</span>
          <a href="#/">Voltar ao início</a>
        </div>
      </footer>
      {!user ? <div className="public-footer-cta"><a className="btn btn-secondary btn-sm" href="#/"><Icon name="ArrowLeft" size={15} /> Voltar à página inicial</a></div> : null}
    </div>
  );
}

function RouteContent() {
  const route = useHashRoute();
  const { user, track } = useLearn();
  const section = route.segments[0] || '';
  const isPrivacy = section === 'privacidade';
  const isLanding = route.path === '/' || section === '';
  const needsAuth = PROTECTED_SECTIONS.has(section);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route.path]);

  useEffect(() => {
    if (user) track('app.page_view', { path: route.path });
  }, [route.path, user, track]);

  let content;
  if (isLanding) {
    content = <Landing key={user ? 'landing-user' : 'landing-guest'} />;
  } else if (isPrivacy) {
    content = user ? (
      <AppShell route={route}>
        <Privacy />
      </AppShell>
    ) : (
      <PublicPrivacy />
    );
  } else if (needsAuth && !user) {
    content = <Landing key={route.path} pendingPath={route.path} requireAuth />;
  } else if (!user) {
    content = <NotFound user={null} />;
  } else {
    let page;
    switch (section) {
      case 'painel':
        page = <Dashboard />;
        break;
      case 'trilhas':
        page = <Tracks />;
        break;
      case 'trilha':
        page = <TrackPage trackId={route.segments[1]} />;
        break;
      case 'aula':
        page = <LessonPage trackId={route.segments[1]} lessonId={route.segments[2]} />;
        break;
      case 'exercicio':
        page = <ExercisePage trackId={route.segments[1]} exerciseId={route.segments[2]} />;
        break;
      case 'playground':
        page = <Playground initialLang={route.query.get('lang') || undefined} />;
        break;
      case 'snippets':
        page = <Snippets />;
        break;
      case 'progresso':
        page = <ProgressPage />;
        break;
      case 'configuracoes':
        page = <SettingsPage />;
        break;
      default:
        page = <NotFound user={user} />;
    }
    content = <AppShell route={route}>{page}</AppShell>;
  }

  return content;
}

function GlobalLayers() {
  const { user, auth, closeAuth, signIn, consent, chooseConsent } = useLearn();
  return (
    <>
      <RouteContent />
      <AuthDialog open={auth.open} onClose={closeAuth} onAuthenticated={signIn} message={auth.message} />
      <CookieBanner
        consent={consent}
        onChoose={chooseConsent}
        onOpenPrivacy={() => navigate(user ? '/privacidade' : '/privacidade')}
      />
      <VlibrasWidget />
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <LearnProvider>
        <GlobalLayers />
      </LearnProvider>
    </ToastProvider>
  );
}
