import type { GameState } from 'book-cricket';
import { TeamId } from 'book-cricket';
import './ScoreBoard.css';

interface ScoreBoardProps {
  gameState: GameState;
}

export function ScoreBoard({ gameState }: ScoreBoardProps) {
  const firstInnings = gameState.firstInnings;
  const secondInnings = gameState.secondInnings;
  const currentInnings = gameState.currentInnings === 1 ? firstInnings : secondInnings;

  const target = gameState.currentInnings === 2 && firstInnings
    ? firstInnings.totalRuns + 1
    : null;

  const battingTeam = currentInnings?.teamId;
  const currentBatsman = currentInnings
    ? currentInnings.batsmen[currentInnings.currentBatsmanIndex]
    : null;

  return (
    <div className="scoreboard">
      <div className="scoreboard-main">
        <div className="team-score">
          <div className="team-name">
            <span className="flag">{battingTeam === TeamId.INDIA ? '🇮🇳' : '🇦🇺'}</span>
            {battingTeam}
          </div>
          <div className="score-display">
            <span className="runs">{currentInnings?.totalRuns || 0}</span>
            <span className="separator">/</span>
            <span className="wickets">{currentInnings?.wickets || 0}</span>
          </div>
          <div className="balls">({currentInnings?.ballsPlayed || 0} balls)</div>
        </div>

        {target && (
          <div className="target-info">
            <span>Target: {target}</span>
            <span className="target-needed">Need {Math.max(0, target - (currentInnings?.totalRuns || 0))} runs</span>
          </div>
        )}
      </div>

      {currentBatsman && !currentBatsman.isOut && (
        <div className="batsman-info">
          <h4>Current Batsman</h4>
          <div className="batsman-stats">
            <div className="stat">
              <span className="stat-label">Runs</span>
              <span className="stat-value">{currentBatsman.runs}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Balls</span>
              <span className="stat-value">{currentBatsman.ballsFaced}</span>
            </div>
            <div className="stat">
              <span className="stat-label">4s</span>
              <span className="stat-value">{currentBatsman.fours}</span>
            </div>
            <div className="stat">
              <span className="stat-label">6s</span>
              <span className="stat-value">{currentBatsman.sixes}</span>
            </div>
          </div>
        </div>
      )}

      {firstInnings && gameState.currentInnings === 2 && (
        <div className="other-innings">
          <div className="innings-label">First Innings</div>
          <div className="innings-score">
            <span className="flag">{firstInnings.teamId === TeamId.INDIA ? '🇮🇳' : '🇦🇺'}</span>
            {firstInnings.teamId}: {firstInnings.totalRuns}/{firstInnings.wickets}
          </div>
        </div>
      )}
    </div>
  );
}
