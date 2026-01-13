/**
 * Core game logic for Book Cricket
 */

import {
  GameState,
  GameStatus,
  TeamId,
  Player,
  GameConfig,
  InningsState,
  BatsmanStats,
  GameResult,
  EightRule
} from '../types';
import { generateRandomPage, interpretPage } from '../book/bookGenerator';
import { updateBatsmanStats, getInningsSummary, isInningsComplete } from './scoreCalculator';

/**
 * Create default game configuration
 */
export function createDefaultConfig(): GameConfig {
  return {
    batsmenPerTeam: 11,
    maxPages: 500,
    eightRule: EightRule.DOT,
    consecutiveEightsRule: false
  };
}

/**
 * Create players for both teams
 */
function createPlayers(): { india: Player[]; australia: Player[] } {
  const indiaPlayers: Player[] = [];
  const australiaPlayers: Player[] = [];

  // Create 11 players for each team
  for (let i = 1; i <= 11; i++) {
    indiaPlayers.push({
      id: `india-${i}`,
      name: `India Player ${i}`,
      team: TeamId.INDIA,
      battingOrder: i
    });

    australiaPlayers.push({
      id: `australia-${i}`,
      name: `Australia Player ${i}`,
      team: TeamId.AUSTRALIA,
      battingOrder: i
    });
  }

  return { india: indiaPlayers, australia: australiaPlayers };
}

/**
 * Initialize a new game
 */
export function initializeGame(config?: Partial<GameConfig>): GameState {
  const fullConfig = { ...createDefaultConfig(), ...config };
  const { india, australia } = createPlayers();

  return {
    config: fullConfig,
    indiaPlayers: india,
    australiaPlayers: australia,
    tossWinner: null,
    battingFirst: null,
    firstInnings: null,
    secondInnings: null,
    currentInnings: 1,
    winner: null,
    status: GameStatus.TOSS
  };
}

/**
 * Perform toss (coin flip)
 */
export function performToss(gameState: GameState): GameState {
  const winner = Math.random() < 0.5 ? TeamId.INDIA : TeamId.AUSTRALIA;

  return {
    ...gameState,
    tossWinner: winner,
    status: GameStatus.TOSS
  };
}

/**
 * Choose to bat or field after toss
 */
export function chooseToBat(gameState: GameState, teamId: TeamId): GameState {
  const battingTeam = teamId;
  const battingPlayers = teamId === TeamId.INDIA ? gameState.indiaPlayers : gameState.australiaPlayers;

  // Initialize first innings
  const firstInnings = createInningsState(battingTeam, battingPlayers);

  return {
    ...gameState,
    battingFirst: battingTeam,
    firstInnings,
    status: GameStatus.FIRST_INNINGS
  };
}

/**
 * Create an innings state
 */
function createInningsState(teamId: TeamId, players: Player[]): InningsState {
  const batsmen: BatsmanStats[] = players.map(player => ({
    playerId: player.id,
    runs: 0,
    ballsFaced: 0,
    isOut: false,
    fours: 0,
    sixes: 0
  }));

  return {
    teamId,
    totalRuns: 0,
    wickets: 0,
    ballsPlayed: 0,
    batsmen,
    currentBatsmanIndex: 0,
    pageHistory: [],
    isComplete: false
  };
}

/**
 * Open the book (main game action)
 */
export function openBook(gameState: GameState): GameState {
  if (gameState.status === GameStatus.COMPLETED) {
    return gameState;
  }

  const innings = gameState.currentInnings === 1 ? gameState.firstInnings : gameState.secondInnings;

  if (!innings || innings.isComplete) {
    return gameState;
  }

  // Generate random page
  const pageNumber = generateRandomPage(gameState.config.maxPages);

  // Get previous page for consecutive 8s rule
  const previousPage = innings.pageHistory[innings.pageHistory.length - 1];

  // Interpret page result
  const pageResult = interpretPage(pageNumber, gameState.config, previousPage);

  // Update current batsman stats
  const currentBatsman = innings.batsmen[innings.currentBatsmanIndex];
  const updatedBatsman = updateBatsmanStats(currentBatsman, pageResult);

  // Update innings
  const updatedBatsmen = [...innings.batsmen];
  updatedBatsmen[innings.currentBatsmanIndex] = updatedBatsman;

  let updatedInnings: InningsState = {
    ...innings,
    batsmen: updatedBatsmen,
    totalRuns: innings.totalRuns + pageResult.runsScored,
    ballsPlayed: innings.ballsPlayed + 1,
    pageHistory: [...innings.pageHistory, pageResult]
  };

  // Handle wicket
  if (pageResult.isWicket) {
    updatedInnings.wickets += 1;
    // Move to next batsman
    updatedInnings.currentBatsmanIndex += 1;
  }

  // Check if innings is complete
  const targetRuns = gameState.currentInnings === 2 && gameState.firstInnings
    ? gameState.firstInnings.totalRuns + 1
    : undefined;

  const isComplete = isInningsComplete(
    updatedInnings,
    gameState.config.batsmenPerTeam,
    targetRuns
  );

  updatedInnings.isComplete = isComplete;

  // Update game state
  let newGameState = { ...gameState };

  if (gameState.currentInnings === 1) {
    newGameState.firstInnings = updatedInnings;
  } else {
    newGameState.secondInnings = updatedInnings;
  }

  // Handle innings completion
  if (isComplete) {
    if (gameState.currentInnings === 1) {
      // First innings complete, start second innings
      newGameState = startSecondInnings(newGameState);
    } else {
      // Second innings complete, game over
      newGameState = completeGame(newGameState);
    }
  }

  return newGameState;
}

/**
 * Start second innings
 */
function startSecondInnings(gameState: GameState): GameState {
  if (!gameState.firstInnings || !gameState.battingFirst) {
    return gameState;
  }

  const fieldingTeam = gameState.battingFirst === TeamId.INDIA ? TeamId.AUSTRALIA : TeamId.INDIA;
  const fieldingPlayers = fieldingTeam === TeamId.INDIA ? gameState.indiaPlayers : gameState.australiaPlayers;

  const secondInnings = createInningsState(fieldingTeam, fieldingPlayers);

  return {
    ...gameState,
    secondInnings,
    currentInnings: 2,
    status: GameStatus.SECOND_INNINGS
  };
}

/**
 * Complete the game and determine winner
 */
function completeGame(gameState: GameState): GameState {
  if (!gameState.firstInnings || !gameState.secondInnings) {
    return gameState;
  }

  const firstScore = gameState.firstInnings.totalRuns;
  const secondScore = gameState.secondInnings.totalRuns;

  let winner: TeamId | 'TIE';

  if (firstScore > secondScore) {
    winner = gameState.firstInnings.teamId;
  } else if (secondScore > firstScore) {
    winner = gameState.secondInnings.teamId;
  } else {
    winner = 'TIE';
  }

  return {
    ...gameState,
    winner,
    status: GameStatus.COMPLETED
  };
}

/**
 * Calculate game result with margin
 */
export function calculateGameResult(gameState: GameState): GameResult | null {
  if (!gameState.firstInnings || !gameState.secondInnings || !gameState.winner) {
    return null;
  }

  const firstSummary = getInningsSummary(gameState.firstInnings);
  const secondSummary = getInningsSummary(gameState.secondInnings);

  let margin: string;

  if (gameState.winner === 'TIE') {
    margin = 'Match Tied';
  } else {
    const winningTeam = gameState.winner;
    const losingTeam = winningTeam === TeamId.INDIA ? TeamId.AUSTRALIA : TeamId.INDIA;

    if (gameState.firstInnings.teamId === winningTeam) {
      // Team batting first won
      const runMargin = gameState.firstInnings.totalRuns - gameState.secondInnings.totalRuns;
      margin = `${winningTeam} won by ${runMargin} run${runMargin > 1 ? 's' : ''}`;
    } else {
      // Team batting second won
      const wicketsRemaining = gameState.config.batsmenPerTeam - gameState.secondInnings.wickets;
      margin = `${winningTeam} won by ${wicketsRemaining} wicket${wicketsRemaining > 1 ? 's' : ''}`;
    }
  }

  return {
    winner: gameState.winner,
    firstInningsSummary: firstSummary,
    secondInningsSummary: secondSummary,
    margin
  };
}
