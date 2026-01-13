import type { InningsState } from 'book-cricket';
import './BookView.css';

interface BookViewProps {
  onOpenBook: () => void;
  disabled: boolean;
  currentInnings: InningsState | null;
  isAITurn: boolean;
}

export function BookView({ onOpenBook, disabled, currentInnings, isAITurn }: BookViewProps) {
  const latestPage = currentInnings?.pageHistory[currentInnings.pageHistory.length - 1];

  return (
    <div className="book-view">
      {isAITurn && (
        <div className="ai-indicator">
          <div className="spinner"></div>
          <p>Australia is opening the book...</p>
        </div>
      )}

      <div className={`book ${latestPage ? 'book-open' : ''}`}>
        <div className="book-cover">
          <div className="book-spine"></div>
          <div className="book-title">CRICKET</div>
        </div>

        {latestPage && (
          <div className="book-page">
            <div className="page-number">Page {latestPage.pageNumber}</div>
            <div className="page-content">
              <div className={`last-digit ${latestPage.isWicket ? 'wicket' : ''} ${latestPage.runsScored >= 4 ? 'boundary' : ''}`}>
                {latestPage.lastDigit}
              </div>
              <div className="page-result">
                {latestPage.isWicket && <span className="result-wicket">❌ OUT!</span>}
                {!latestPage.isWicket && latestPage.runsScored === 0 && <span className="result-dot">• Dot Ball</span>}
                {!latestPage.isWicket && latestPage.runsScored > 0 && (
                  <span className={`result-runs ${latestPage.runsScored >= 4 ? 'boundary' : ''}`}>
                    {latestPage.runsScored === 4 && '🏏 FOUR!'}
                    {latestPage.runsScored === 6 && '🎯 SIX!'}
                    {latestPage.runsScored !== 4 && latestPage.runsScored !== 6 && `${latestPage.runsScored} run${latestPage.runsScored > 1 ? 's' : ''}`}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <button
        className="btn btn-large btn-primary open-book-btn"
        onClick={onOpenBook}
        disabled={disabled || isAITurn}
      >
        {isAITurn ? 'Please Wait...' : '📖 Open Book'}
      </button>

      {currentInnings && currentInnings.pageHistory.length > 0 && (
        <div className="page-history">
          <h3>Recent Pages</h3>
          <div className="history-list">
            {currentInnings.pageHistory.slice(-10).reverse().map((page, index) => (
              <div key={index} className={`history-item ${page.isWicket ? 'wicket' : ''}`}>
                <span className="history-page">P{page.pageNumber}</span>
                <span className="history-result">
                  {page.isWicket && '❌'}
                  {!page.isWicket && page.runsScored === 0 && '•'}
                  {!page.isWicket && page.runsScored > 0 && page.runsScored}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
