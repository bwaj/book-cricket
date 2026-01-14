/**
 * Score calculation utilities for Book Cricket
 */

import { BatsmanStats, PageResult, InningsState, InningsSummary, TeamId } from '../types';

/**
 * Update batsman stats after a page result
 */
export function updateBatsmanStats(
  batsman: BatsmanStats,
  pageResult: PageResult
): BatsmanStats {
  const updatedStats = { ...batsman };

  updatedStats.ballsFaced += 1;
  updatedStats.runs += pageResult.runsScored;

  if (pageResult.isWicket) {
    updatedStats.isOut = true;
  }

  // Track boundaries
  if (pageResult.runsScored === 4) {
    updatedStats.fours += 1;
  } else if (pageResult.runsScored === 6) {
    updatedStats.sixes += 1;
  }

  return updatedStats;
}

/**
 * Get innings summary
 */
export function getInningsSummary(innings: InningsState): InningsSummary {
  // Find top scorer
  let topScorer: { playerId: string; runs: number } | null = null;

  for (const batsman of innings.batsmen) {
    if (!topScorer || batsman.runs > topScorer.runs) {
      topScorer = {
        playerId: batsman.playerId,
        runs: batsman.runs
      };
    }
  }

  return {
    teamId: innings.teamId,
    totalRuns: innings.totalRuns,
    wickets: innings.wickets,
    ballsPlayed: innings.ballsPlayed,
    topScorer
  };
}

/**
 * Calculate strike rate (runs per 100 balls)
 */
export function calculateStrikeRate(runs: number, ballsFaced: number): number {
  if (ballsFaced === 0) return 0;
  return (runs / ballsFaced) * 100;
}

/**
 * Calculate run rate (runs per ball)
 */
export function calculateRunRate(runs: number, balls: number): number {
  if (balls === 0) return 0;
  return runs / balls;
}

/**
 * Check if innings is complete
 */
export function isInningsComplete(
  innings: InningsState,
  batsmenPerTeam: number,
  targetRuns?: number
): boolean {
  // Innings ends when 10 wickets fall (need 2 batsmen to continue)
  if (innings.wickets >= batsmenPerTeam - 1) {
    return true;
  }

  // Target achieved (in second innings)
  if (targetRuns !== undefined && innings.totalRuns >= targetRuns) {
    return true;
  }

  return false;
}

/**
 * Format score display (e.g., "145/7")
 */
export function formatScore(runs: number, wickets: number): string {
  return `${runs}/${wickets}`;
}
