/** Rock, paper, scissors rules used to decide a match. Pure functions, no Angular. */

export type Move = 'ROCK' | 'PAPER' | 'SCISSORS';

export interface MoveOption {
  move: Move;
  label: string;
  icon: string;
}

export const MOVES: MoveOption[] = [
  { move: 'ROCK', label: 'Piedra', icon: '✊' },
  { move: 'PAPER', label: 'Papel', icon: '✋' },
  { move: 'SCISSORS', label: 'Tijera', icon: '✌️' },
];

/** Each move beats exactly one other move. */
const BEATS: Record<Move, Move> = {
  ROCK: 'SCISSORS',
  PAPER: 'ROCK',
  SCISSORS: 'PAPER',
};

/** Result of a throw: 1 or 2 is the winning player, 0 is a tie (the throw is repeated). */
export type DuelResult = 0 | 1 | 2;

export function duel(move1: Move, move2: Move): DuelResult {
  if (move1 === move2) {
    return 0;
  }
  return BEATS[move1] === move2 ? 1 : 2;
}

export function moveOption(move: Move): MoveOption {
  return MOVES.find((option) => option.move === move)!;
}
