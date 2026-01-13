/**
 * Core types for Book Cricket game
 */

export enum TeamId {
  INDIA = 'INDIA',
  AUSTRALIA = 'AUSTRALIA'
}

export enum GameStatus {
  SETUP = 'SETUP',
  TOSS = 'TOSS',
  FIRST_INNINGS = 'FIRST_INNINGS',
  INNINGS_BREAK = 'INNINGS_BREAK',
  SECOND_INNINGS = 'SECOND_INNINGS',
  COMPLETED = 'COMPLETED'
}

export enum EightRule {
  DOT = 'DOT',        // 8 = no runs
  ONE_RUN = 'ONE_RUN' // 8 = 1 run
}

export interface GameConfig {
  batsmenPerTeam: number;      // Default: 11
  maxPages: number;             // Default: 500
  eightRule: EightRule;         // How to handle digit 8
  consecutiveEightsRule: boolean; // true = 2 consecutive 8s = 3 runs
}

export interface Player {
  id: string;
  name: string;
  team: TeamId;
  battingOrder: number; // 1-11
}

export interface BatsmanStats {
  playerId: string;
  runs: number;
  ballsFaced: number;
  isOut: boolean;
  fours: number;
  sixes: number;
}

export interface PageResult {
  pageNumber: number;
  lastDigit: number;
  runsScored: number;
  isWicket: boolean;
  isDotBall: boolean;
}

export interface InningsState {
  teamId: TeamId;
  totalRuns: number;
  wickets: number;
  ballsPlayed: number;
  batsmen: BatsmanStats[];
  currentBatsmanIndex: number;
  pageHistory: PageResult[];
  isComplete: boolean;
}

export interface GameState {
  config: GameConfig;

  // Teams
  indiaPlayers: Player[];
  australiaPlayers: Player[];

  // Toss
  tossWinner: TeamId | null;
  battingFirst: TeamId | null;

  // Innings
  firstInnings: InningsState | null;
  secondInnings: InningsState | null;
  currentInnings: 1 | 2;

  // Result
  winner: TeamId | 'TIE' | null;
  status: GameStatus;
}

export interface InningsSummary {
  teamId: TeamId;
  totalRuns: number;
  wickets: number;
  ballsPlayed: number;
  topScorer: {
    playerId: string;
    runs: number;
  } | null;
}

export interface GameResult {
  winner: TeamId | 'TIE';
  firstInningsSummary: InningsSummary;
  secondInningsSummary: InningsSummary;
  margin: string; // e.g., "India won by 50 runs" or "Australia won by 4 wickets"
}
