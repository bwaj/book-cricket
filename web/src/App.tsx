import { useState, useEffect } from 'react';
import type { GameState } from 'book-cricket';
import {
  initializeGame,
  performToss,
  chooseToBat,
  openBook,
  calculateGameResult,
  TeamId,
  GameStatus
} from 'book-cricket';
import './App.css';
import { TossScreen } from './components/TossScreen';
import { BookView } from './components/BookView';
import { ScoreBoard } from './components/ScoreBoard';
import { GameResult } from './components/GameResult';

function App() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isAITurn, setIsAITurn] = useState(false);

  // Initialize game on mount
  useEffect(() => {
    const newGame = initializeGame();
    const withToss = performToss(newGame);
    setGameState(withToss);
  }, []);

  // Handle AI turns
  useEffect(() => {
    if (!gameState || gameState.status === GameStatus.COMPLETED) return;

    const currentTeam = gameState.currentInnings === 1
      ? gameState.battingFirst
      : (gameState.battingFirst === TeamId.INDIA ? TeamId.AUSTRALIA : TeamId.INDIA);

    // AI is Australia
    if (currentTeam === TeamId.AUSTRALIA &&
        (gameState.status === GameStatus.FIRST_INNINGS || gameState.status === GameStatus.SECOND_INNINGS)) {
      setIsAITurn(true);
      setTimeout(() => {
        handleOpenBook();
        setIsAITurn(false);
      }, 1500); // AI thinks for 1.5 seconds
    }
  }, [gameState?.status, gameState?.firstInnings?.ballsPlayed, gameState?.secondInnings?.ballsPlayed]);

  const handleTossChoice = (batFirst: boolean) => {
    if (!gameState || !gameState.tossWinner) return;

    const battingTeam = batFirst ? gameState.tossWinner :
      (gameState.tossWinner === TeamId.INDIA ? TeamId.AUSTRALIA : TeamId.INDIA);

    const newState = chooseToBat(gameState, battingTeam);
    setGameState(newState);
  };

  const handleOpenBook = () => {
    if (!gameState) return;

    const newState = openBook(gameState);
    setGameState(newState);
  };

  const handleNewGame = () => {
    const newGame = initializeGame();
    const withToss = performToss(newGame);
    setGameState(withToss);
  };

  if (!gameState) {
    return <div className="app loading">Loading...</div>;
  }

  const getCurrentInnings = () => {
    return gameState.currentInnings === 1 ? gameState.firstInnings : gameState.secondInnings;
  };

  const currentInnings = getCurrentInnings();
  const isHumanTurn = currentInnings?.teamId === TeamId.INDIA;

  return (
    <div className="app">
      <header className="app-header">
        <h1>📖 Book Cricket</h1>
        <p className="subtitle">India 🇮🇳 vs Australia 🇦🇺</p>
      </header>

      <div className="game-container">
        {gameState.status === GameStatus.TOSS && (
          <TossScreen
            tossWinner={gameState.tossWinner!}
            onChoice={handleTossChoice}
          />
        )}

        {(gameState.status === GameStatus.FIRST_INNINGS || gameState.status === GameStatus.SECOND_INNINGS) && (
          <>
            <ScoreBoard gameState={gameState} />

            <BookView
              onOpenBook={handleOpenBook}
              disabled={!isHumanTurn || isAITurn}
              currentInnings={currentInnings}
              isAITurn={isAITurn}
            />
          </>
        )}

        {gameState.status === GameStatus.COMPLETED && (
          <GameResult
            gameState={gameState}
            result={calculateGameResult(gameState)}
            onNewGame={handleNewGame}
          />
        )}
      </div>
    </div>
  );
}

export default App;
