import { TeamId } from 'book-cricket';
import './TossScreen.css';

interface TossScreenProps {
  tossWinner: TeamId;
  onChoice: (batFirst: boolean) => void;
}

export function TossScreen({ tossWinner, onChoice }: TossScreenProps) {
  const isIndia = tossWinner === TeamId.INDIA;

  return (
    <div className="toss-screen">
      <div className="toss-coin">🪙</div>
      <h2>Toss Result</h2>
      <p className="toss-winner">
        <span className="team-flag">{isIndia ? '🇮🇳' : '🇦🇺'}</span>
        <strong>{tossWinner}</strong> won the toss!
      </p>

      {isIndia && (
        <div className="toss-choice">
          <p>What would you like to do?</p>
          <div className="choice-buttons">
            <button className="btn btn-primary" onClick={() => onChoice(true)}>
              Bat First
            </button>
            <button className="btn btn-secondary" onClick={() => onChoice(false)}>
              Field First
            </button>
          </div>
        </div>
      )}

      {!isIndia && (
        <div className="toss-choice">
          <p className="ai-thinking">Australia is deciding...</p>
          <button className="btn btn-primary" onClick={() => onChoice(true)}>
            Continue
          </button>
        </div>
      )}
    </div>
  );
}
