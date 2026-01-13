import type { GameState, GameResult as GameResultType } from 'book-cricket';
import { TeamId } from 'book-cricket';
import './GameResult.css';

interface GameResultProps {
  gameState: GameState;
  result: GameResultType | null;
  onNewGame: () => void;
}

export function GameResult({ result, onNewGame }: GameResultProps) {
  if (!result) return null;

  const isTie = result.winner === 'TIE';
  const indiaWon = result.winner === TeamId.INDIA;

  return (
    <div className="game-result">
      <div className={`result-header ${isTie ? 'tie' : indiaWon ? 'india-won' : 'australia-won'}`}>
        <h2>
          {isTie && '🤝 Match Tied!'}
          {!isTie && indiaWon && '🎉 India Wins!'}
          {!isTie && !indiaWon && '🎊 Australia Wins!'}
        </h2>
        <p className="result-margin">{result.margin}</p>
      </div>

      <div className="final-scores">
        <div className="innings-summary">
          <div className="team-header">
            <span className="flag">
              {result.firstInningsSummary.teamId === TeamId.INDIA ? '🇮🇳' : '🇦🇺'}
            </span>
            <h3>{result.firstInningsSummary.teamId}</h3>
          </div>
          <div className="score">
            {result.firstInningsSummary.totalRuns}/{result.firstInningsSummary.wickets}
          </div>
          <div className="details">
            {result.firstInningsSummary.ballsPlayed} balls
          </div>
        </div>

        <div className="vs">vs</div>

        <div className="innings-summary">
          <div className="team-header">
            <span className="flag">
              {result.secondInningsSummary.teamId === TeamId.INDIA ? '🇮🇳' : '🇦🇺'}
            </span>
            <h3>{result.secondInningsSummary.teamId}</h3>
          </div>
          <div className="score">
            {result.secondInningsSummary.totalRuns}/{result.secondInningsSummary.wickets}
          </div>
          <div className="details">
            {result.secondInningsSummary.ballsPlayed} balls
          </div>
        </div>
      </div>

      <button className="btn btn-large btn-primary" onClick={onNewGame}>
        🎮 New Game
      </button>
    </div>
  );
}
