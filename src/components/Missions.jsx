import { useLearn } from '../state/LearnContext.jsx';
import { missionProgress } from '../lib/gamification.js';
import { ProgressBar } from './ProgressBar.jsx';
import { Icon } from './Icon.jsx';

export function MissionList({ period = 'daily', compact = false }) {
  const { progress, claimMission } = useLearn();
  const missions = missionProgress(progress, new Date())[period];

  return (
    <ul className={`mission-list ${compact ? 'mission-list-compact' : ''}`}>
      {missions.map((mission) => {
        const remaining = Math.max(0, mission.target - mission.value);
        return (
          <li key={mission.id} className={`mission-item ${mission.claimed ? 'is-claimed' : ''} ${mission.complete ? 'is-complete' : ''}`}>
            <div className="mission-main">
              <div className="mission-title-row">
                <span className="mission-title">{mission.title}</span>
                <span className="xp-chip">+{mission.xp} XP</span>
              </div>
              {!compact ? <p className="mission-desc">{mission.description}</p> : null}
              <ProgressBar
                value={mission.value}
                max={mission.target}
                tone={mission.complete ? 'success' : 'accent'}
                label={`${mission.title}: ${mission.value} de ${mission.target}`}
                size="sm"
              />
              <span className="mission-count">
                {mission.claimed ? 'Resgatada' : mission.complete ? 'Meta batida — resgate disponível' : `${mission.value} de ${mission.target}${compact ? '' : ` · faltam ${remaining}`}`}
              </span>
            </div>
            <button
              type="button"
              className={`btn btn-sm ${mission.complete && !mission.claimed ? 'btn-primary' : 'btn-secondary'}`}
              disabled={!mission.complete || mission.claimed}
              onClick={() => claimMission(mission)}
            >
              {mission.claimed ? (
                <>
                  <Icon name="Check" size={15} /> Resgatada
                </>
              ) : (
                'Resgatar'
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
