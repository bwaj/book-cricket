/**
 * Book generator for Book Cricket
 * Handles random page generation and score interpretation
 */

import { GameConfig, PageResult, EightRule } from '../types';

/**
 * Generate a random EVEN page number
 */
export function generateRandomPage(maxPages: number): number {
  // Ensure we get an even number between 2 and maxPages
  const maxEvenPage = Math.floor(maxPages / 2) * 2; // Round down to nearest even
  const randomEvenIndex = Math.floor(Math.random() * (maxEvenPage / 2)) + 1;
  return randomEvenIndex * 2; // Always returns even number
}

/**
 * Get the last digit from a page number
 */
export function getLastDigit(pageNumber: number): number {
  return pageNumber % 10;
}

/**
 * Interpret the page result based on game rules
 */
export function interpretPage(
  pageNumber: number,
  config: GameConfig,
  previousPage?: PageResult
): PageResult {
  const lastDigit = getLastDigit(pageNumber);

  let runsScored = 0;
  let isWicket = false;
  let isDotBall = false;

  // Handle last digit scoring
  if (lastDigit === 0) {
    // OUT!
    isWicket = true;
    runsScored = 0;
  } else if (lastDigit === 2 || lastDigit === 4 || lastDigit === 6) {
    // Direct runs
    runsScored = lastDigit;
  } else if (lastDigit === 8) {
    // Special case: depends on config
    if (config.eightRule === EightRule.DOT) {
      isDotBall = true;
      runsScored = 0;
    } else {
      runsScored = 1;
    }

    // Check consecutive 8s rule
    if (config.consecutiveEightsRule && previousPage && previousPage.lastDigit === 8) {
      // Two consecutive 8s = 3 runs
      runsScored = 3;
      isDotBall = false;
    }
  } else {
    // Odd digits (1, 3, 5, 7, 9) shouldn't appear on even pages
    // But if they do, treat as dot ball
    isDotBall = true;
    runsScored = 0;
  }

  return {
    pageNumber,
    lastDigit,
    runsScored,
    isWicket,
    isDotBall
  };
}

/**
 * Validate that a page number is even
 */
export function isEvenPage(pageNumber: number): boolean {
  return pageNumber % 2 === 0;
}
