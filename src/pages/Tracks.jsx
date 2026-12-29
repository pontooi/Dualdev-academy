import { useState } from 'react';
import { useLearn } from '../state/LearnContext.jsx';
import { TRACKS, CATEGORIES } from '../data/tracks/index.js';
import { trackCompletion } from '../lib/gamification.js';
import { ProgressBar } from '../components/ProgressBar.jsx';
import { Icon } from '../components/Icon.jsx';
import { LanguageIcon } from '../components/LanguageIcon.jsx';

export function Tracks() {
  const { progress } = useLearn();
  const [filter, setFilter] = useState('todas');

  const filters = [{ id: 'todas', label: 'Todas' }, ...CATEGORIES.map((c) => ({ id: c.id, label: c.label }))];
  const groups = CATEGORIES.filter((category) => filter === 'todas' || filter === category.id);

  return (
    <div className="page-stack">
      <header className="page-head">
        <div>
          <p className="eyebrow">Trilhas</p>
          <h1>Escolha o próximo caminho.</h1>
          <p className="page-lead">
            13 trilhas, 3 aulas completas e 20 exercícios em cada, com prática de código dentro das aulas e um laboratório livre na trilha. Você pode começar por qualquer uma — a ordem sugerida dentro de cada trilha introduz os conceitos antes de pedir prática.
          </p>
        </div>
      </header>

      <div className="filter-row" role="group" aria-label="Filtrar trilhas por categoria">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`filter-chip ${filter === item.id ? 'is-active' : ''}`}
            aria-pressed={filter === item.id}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {groups.map((category) => {
        const tracks = TRACKS.filter((track) => track.category === category.id);
        return (
          <section key={category.id} className="track-section" aria-labelledby={`cat-${category.id}`}>
            <div className="track-section-head">
              <h2 id={`cat-${category.id}`}>{category.label}</h2>
              <p>{category.description}</p>
            </div>
            <ul className="tracks-grid">
              {tracks.map((track) => {
                const completion = trackCompletion(progress, track);
                const started = completion.done > 0;
                return (
                  <li key={track.id}>
                    <a className="track-tile" href={`#/trilha/${track.id}`}>
                      <div className="track-tile-top">
                        <span className={`monogram mono-${track.id}`} aria-hidden="true"><LanguageIcon id={track.id} /></span>
                        <span className="level-badge">{track.level}</span>
                      </div>
                      <h3>{track.name}</h3>
                      <p>{track.description}</p>
                      <div className="track-tile-progress">
                        <div className="track-tile-progress-row">
                          <span>{started ? `${completion.done} de ${completion.total} concluídos` : 'Ainda não iniciada'}</span>
                          <strong>{completion.percent}%</strong>
                        </div>
                        <ProgressBar value={completion.done} max={completion.total} label={`${track.name}: ${completion.percent}%`} size="sm" tone={completion.percent === 100 ? 'success' : 'accent'} />
                      </div>
                      <div className="track-tile-foot">
                        <span><Icon name="BookOpen" size={15} /> {track.lessons.length} aulas</span>
                        <span><Icon name="ListChecks" size={15} /> {track.exercises.length} exercícios</span>
                        <Icon name="ArrowRight" size={17} className="track-tile-arrow" />
                      </div>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
