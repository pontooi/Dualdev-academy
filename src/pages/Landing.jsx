import { useEffect, useRef, useState } from 'react';
import { useLearn } from '../state/LearnContext.jsx';
import { TRACKS, CATEGORIES } from '../data/tracks/index.js';
import { Icon } from '../components/Icon.jsx';
import { LanguageIcon } from '../components/LanguageIcon.jsx';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { FontSizeControls } from '../components/FontSizeControls.jsx';
import { BrandWord } from '../components/AppShell.jsx';
import { navigate } from '../lib/router.js';

const TOTAL_LESSONS = TRACKS.reduce((sum, track) => sum + track.lessons.length, 0);
const TOTAL_EXERCISES = TRACKS.reduce((sum, track) => sum + track.exercises.length, 0);

const STEPS = [
  {
    icon: 'BookOpen',
    title: 'Estude com exemplos reais',
    text: 'Cada aula foi escrita para quem nunca programou: explicação em palavras simples, sintaxe passo a passo, exemplo linha por linha, erros comuns, resumo e um bloco “Tente você mesmo”.',
  },
  {
    icon: 'ListChecks',
    title: 'Pratique com correção automática',
    text: `${TOTAL_EXERCISES} exercícios com correção automática. Cada desafio de código tem 3 dicas progressivas — a última libera a resposta — e o feedback mostra o critério que faltou.`,
  },
  {
    icon: 'ChartBar',
    title: 'Veja o progresso crescer',
    text: 'XP, níveis, missões diárias e semanais, conquistas e sequência de estudo — tudo salvo neste navegador, sem enviar dados a servidores.',
  },
];

function CodePreview() {
  return (
    <div className="hero-preview" aria-label="Prévia do editor de código com autocomplete">
      <div className="preview-top">
        <div className="preview-tab">
          <Icon name="FileText" size={15} />
          <span>estudo.js</span>
        </div>
        <span className="preview-runtime">JavaScript</span>
      </div>
      <div className="preview-code" aria-hidden="true">
        <div className="code-line"><span className="ln">1</span><span><span className="tk-k">const</span> trilha = [<span className="tk-s">"HTML"</span>, <span className="tk-s">"CSS"</span>, <span className="tk-s">"JavaScript"</span>];</span></div>
        <div className="code-line"><span className="ln">2</span><span /></div>
        <div className="code-line"><span className="ln">3</span><span>trilha.<span className="tk-f">forEach</span>((passo, i) <span className="tk-p">=&gt;</span> {'{'}</span></div>
        <div className="code-line active"><span className="ln">4</span><span className="indent">conso<span className="caret" /></span></div>
        <div className="code-line"><span className="ln">5</span><span className="indent"><span className="tk-f">console</span>.<span className="tk-f">log</span>(<span className="tk-s">`</span><span className="tk-p">${'{'}</span>i + 1{'}'}. <span className="tk-p">${'{'}</span>passo{'}'}<span className="tk-s">`</span>);</span></div>
        <div className="code-line"><span className="ln">6</span><span>{'}'});</span></div>
      </div>
      <div className="preview-popup" aria-hidden="true">
        <div className="popup-row is-selected">
          <span className="popup-icon">ƒ</span>
          <span className="popup-label">log</span>
          <span className="popup-detail">imprime no console</span>
        </div>
        <div className="popup-row">
          <span className="popup-icon">ƒ</span>
          <span className="popup-label">warn</span>
          <span className="popup-detail">alerta no console</span>
        </div>
        <div className="popup-row">
          <span className="popup-icon">ƒ</span>
          <span className="popup-label">error</span>
          <span className="popup-detail">erro no console</span>
        </div>
        <div className="popup-row">
          <span className="popup-icon">p</span>
          <span className="popup-label">length</span>
          <span className="popup-detail">tamanho</span>
        </div>
        <div className="popup-keys">
          <span><kbd>Tab</kbd> aceitar</span>
          <span><kbd>Esc</kbd> fechar</span>
          <span><kbd>Ctrl</kbd>+<kbd>Espaço</kbd> abrir</span>
        </div>
      </div>
      <div className="preview-output">
        <span className="output-label">Saída</span>
        <pre>{'1. HTML\n2. CSS\n3. JavaScript'}</pre>
      </div>
    </div>
  );
}

export function Landing({ pendingPath = '/painel', requireAuth = false }) {
  const { user, openAuth, fontScale, changeFontScale } = useLearn();
  const catalogRef = useRef(null);
  const howRef = useRef(null);
  const playgroundRef = useRef(null);
  const demoRef = useRef(null);
  const demoVideoRef = useRef(null);
  const [demoStarted, setDemoStarted] = useState(false);

  useEffect(() => {
    if (requireAuth) {
      openAuth('Entre para abrir esta página e continuar de onde parou. Seu progresso é salvo neste navegador.', pendingPath);
    }
    // Runs once for the blocked navigation that rendered this landing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = (path) => {
    if (user) navigate(path);
    else openAuth('', path);
  };

  const scrollTo = (ref) => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const startDemo = () => {
    setDemoStarted(true);
    demoVideoRef.current?.play().catch(() => {});
  };

  return (
    <div className="landing">
      <a
        className="skip-link"
        href="#conteudo"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById('conteudo');
          main?.focus();
          main?.scrollIntoView();
        }}
      >
        Pular para o conteúdo
      </a>

      <header className="landing-header">
        <div className="landing-header-inner">
          <a href="#/" className="landing-brand" aria-label="DualDev Academy — início">
            <BrandWord />
          </a>
          <nav className="landing-nav" aria-label="Navegação da página inicial">
            <button type="button" className="nav-link" onClick={() => scrollTo(demoRef)}>Demonstração</button>
            <button type="button" className="nav-link" onClick={() => scrollTo(catalogRef)}>Trilhas</button>
            <button type="button" className="nav-link" onClick={() => scrollTo(howRef)}>Como funciona</button>
            <button type="button" className="nav-link" onClick={() => scrollTo(playgroundRef)}>Playground</button>
            <a className="nav-link" href="#/privacidade">Privacidade</a>
          </nav>
          <div className="landing-header-actions">
            <ThemeToggle />
            <FontSizeControls scale={fontScale} onChange={changeFontScale} compact />
            <button type="button" className="btn btn-primary btn-sm" onClick={() => go(user ? '/painel' : pendingPath)}>
              {user ? 'Voltar ao painel' : 'Entrar'}
            </button>
          </div>
        </div>
      </header>

      <main id="conteudo" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="eyebrow">Aprender programação em português</p>
              <h1 id="hero-title">
                Do primeiro <code>print</code> à sua primeira <em>API</em>.
              </h1>
              <p className="hero-lead">
                Treze trilhas guiadas, {TOTAL_LESSONS} aulas e {TOTAL_EXERCISES} exercícios com correção automática. Estude no seu ritmo, pratique no navegador e
                acompanhe seu progresso — sem instalar nada.
              </p>
              <div className="hero-actions">
                <button type="button" className="btn btn-primary btn-lg" onClick={() => go(user ? '/painel' : '/painel')}>
                  Começar agora
                  <Icon name="ArrowRight" size={18} />
                </button>
                <button type="button" className="btn btn-secondary btn-lg" onClick={() => scrollTo(demoRef)}>
                  <Icon name="Play" size={18} />
                  Ver demonstração
                </button>
              </div>
              <ul className="hero-facts" aria-label="Destaques da plataforma">
                <li><Icon name="Check" size={16} /> 13 trilhas completas</li>
                <li><Icon name="Check" size={16} /> {TOTAL_EXERCISES} exercícios corrigidos</li>
                <li><Icon name="Check" size={16} /> Progresso só neste dispositivo</li>
              </ul>
            </div>
            <div className="hero-visual">
              <CodePreview />
              <p className="hero-caption">
                <Icon name="Sparkles" size={15} /> Autocomplete com <kbd>Tab</kbd>, <kbd>Enter</kbd>, <kbd>Esc</kbd> e <kbd>Ctrl</kbd>+<kbd>Espaço</kbd>.
              </p>
            </div>
          </div>
        </section>

        <section className="demo" ref={demoRef} aria-labelledby="demo-title">
          <div className="section-inner">
            <div className="section-head demo-head">
              <p className="eyebrow">Demonstração</p>
              <h2 id="demo-title">Veja o DualDev Academy em ação.</h2>
              <p className="section-lead">
                Um tour de 1 minuto pelas trilhas, aulas, playground, progresso e configurações — incluindo os temas e as fontes que
                mudam todo o site.
              </p>
            </div>
            <div className="demo-stage">
              <div className="demo-frame">
                <div className="demo-chrome" aria-hidden="true">
                  <span className="demo-dots"><i /><i /><i /></span>
                  <span className="demo-url">pontooi.github.io/Dualdev-academy</span>
                  <span className="demo-badge">Tour em vídeo · 1 min</span>
                </div>
                <div className="demo-screen">
                  <video
                    ref={demoVideoRef}
                    aria-label="Demonstração em vídeo do DualDev Academy"
                    controls={demoStarted}
                    preload="none"
                    playsInline
                    poster={`${import.meta.env.BASE_URL}media/demo-poster.jpg`}
                    onPlay={() => setDemoStarted(true)}
                  >
                    <source src={`${import.meta.env.BASE_URL}media/demo.mp4`} type="video/mp4" />
                    Seu navegador não suporta vídeo HTML5.{' '}
                    <a href={`${import.meta.env.BASE_URL}media/demo.mp4`}>Baixe a demonstração em vídeo</a>.
                  </video>
                  {!demoStarted ? (
                    <button type="button" className="demo-play" onClick={startDemo}>
                      <span className="demo-play-icon"><Icon name="Play" size={30} /></span>
                      <span className="demo-play-copy">
                        <strong>Assistir à demonstração</strong>
                        <small>1 minuto · do login às configurações</small>
                      </span>
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
            <ul className="demo-facts" aria-label="Destaques mostrados na demonstração">
              <li><Icon name="Library" size={16} /> 13 trilhas e 65 aulas</li>
              <li><Icon name="Terminal" size={16} /> Playground com execução real</li>
              <li><Icon name="Palette" size={16} /> 12 temas prontos</li>
              <li><Icon name="Type" size={16} /> 5 estilos de fonte</li>
            </ul>
          </div>
        </section>

        <section className="catalog" ref={catalogRef} aria-labelledby="catalog-title">
          <div className="section-inner">
            <div className="section-head">
              <p className="eyebrow">Catálogo</p>
              <h2 id="catalog-title">Treze trilhas. Uma base sólida.</h2>
              <p className="section-lead">
                Cada trilha tem 5 aulas completas, 20 exercícios, um laboratório de prática e uma ordem pensada para quem está começando. Escolha por objetivo ou percorra todas para comparar as linguagens.
              </p>
            </div>
            <div className="catalog-columns">
              {CATEGORIES.map((category) => {
                const tracks = TRACKS.filter((track) => track.category === category.id);
                return (
                  <div key={category.id} className="catalog-column">
                    <div className="catalog-column-head">
                      <h3>{category.label}</h3>
                      <p>{category.description}</p>
                    </div>
                    <ul className="track-list">
                      {tracks.map((track) => (
                        <li key={track.id}>
                          <button type="button" className="track-card" onClick={() => go(`/trilha/${track.id}`)}>
                            <span className={`monogram mono-${track.id}`} aria-hidden="true"><LanguageIcon id={track.id} /></span>
                            <span className="track-card-body">
                              <span className="track-card-top">
                                <strong>{track.name}</strong>
                                <span className="level-badge">{track.level}</span>
                              </span>
                              <span className="track-card-desc">{track.description}</span>
                              <span className="track-card-meta">{track.lessons.length} aulas · {track.exercises.length} exercícios</span>
                            </span>
                            <Icon name="ArrowUpRight" size={17} className="track-card-arrow" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="how" ref={howRef} aria-labelledby="how-title">
          <div className="section-inner">
            <div className="section-head">
              <p className="eyebrow">Como funciona</p>
              <h2 id="how-title">Estudo curto, prática imediata, retorno visível.</h2>
            </div>
            <ol className="step-grid">
              {STEPS.map((step, index) => (
                <li key={step.title} className="step-card">
                  <div className="step-top">
                    <span className="step-number">0{index + 1}</span>
                    <Icon name={step.icon} size={22} />
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
            <p className="how-note">
              <Icon name="Info" size={16} />
              O login com Google é opcional para configurar. Sem ele, o modo demonstração mantém seu progresso local por perfil.
            </p>
          </div>
        </section>

        <section className="playground-cta" ref={playgroundRef} aria-labelledby="playground-cta-title">
          <div className="section-inner playground-cta-inner">
            <div className="playground-cta-copy">
              <p className="eyebrow eyebrow-light">Playground</p>
              <h2 id="playground-cta-title">Uma ideia na cabeça? Escreva e execute aqui.</h2>
              <p>
                HTML, CSS, JavaScript e React rodam ao vivo em um painel isolado no seu navegador. Python, Java, Node.js, PHP, C, C++,
                C#, SQL e Git também executam no playground — com envio sob demanda para o serviço público Wandbox ou simulação local.
              </p>
              <button type="button" className="btn btn-light btn-lg" onClick={() => go('/playground')}>
                Abrir o playground
                <Icon name="ArrowRight" size={18} />
              </button>
            </div>
            <div className="playground-cta-code" aria-hidden="true">
              <div className="pcc-head"><span>console</span><span>saída ao vivo</span></div>
              <pre>{`const nota = 8.5;\nconst frequencia = 0.9;\n\nconst aprovada = nota >= 7 && frequencia >= 0.75;\nconsole.log(aprovada ? "Aprovada" : "Em recuperação");\n\n// → Aprovada`}</pre>
            </div>
          </div>
        </section>

        <section className="final-cta" aria-labelledby="final-cta-title">
          <div className="section-inner final-cta-inner">
            <div>
              <h2 id="final-cta-title">Comece pela trilha que combina com o seu objetivo.</h2>
              <p>Leva menos de um minuto para entrar e o seu progresso fica guardado para a próxima visita.</p>
            </div>
            <div className="final-cta-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => go('/trilhas')}>
                {user ? 'Ver trilhas' : 'Entrar e escolher uma trilha'}
                <Icon name="ArrowRight" size={18} />
              </button>
              <a className="btn btn-secondary btn-lg" href="#/privacidade">
                Privacidade e LGPD
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="section-inner landing-footer-inner">
          <div className="footer-brand">
            <BrandWord />
            <p>Feito para aprender programação em português, com os dados guardados no seu navegador.</p>
          </div>
          <nav className="footer-links" aria-label="Links do rodapé">
            <button type="button" onClick={() => scrollTo(demoRef)}>Demonstração</button>
            <button type="button" onClick={() => scrollTo(catalogRef)}>Trilhas</button>
            <button type="button" onClick={() => scrollTo(howRef)}>Como funciona</button>
            <button type="button" onClick={() => scrollTo(playgroundRef)}>Playground</button>
            <a href="#/privacidade">Privacidade e LGPD</a>
          </nav>
        </div>
        <div className="section-inner footer-note">
          <span>DualDev Academy · projeto local de estudos</span>
          <span>VLibras e vídeos do YouTube são serviços externos opcionais.</span>
        </div>
      </footer>
    </div>
  );
}
