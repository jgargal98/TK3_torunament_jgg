import { NgTemplateOutlet } from '@angular/common';
import { Component, input, output } from '@angular/core';

import { BracketMatch, BracketRound, isPlayable } from '../../core/bracket';
import { ParticipantSummary } from '../../core/models';

/** Pending match the user wants to play: both players are known. */
export interface MatchPlay {
  matchId: number;
  player1: ParticipantSummary;
  player2: ParticipantSummary;
}

/**
 * Draws the KO tree: one column per round, joined with lines. Each pair of matches
 * (2k, 2k+1) is connected to the match k of the next column. When `interactive` is on,
 * clicking a pending match emits `play` so the page can decide it.
 */
@Component({
  selector: 'app-bracket',
  imports: [NgTemplateOutlet],
  templateUrl: './bracket.html',
  styleUrl: './bracket.css',
})
export class Bracket {
  readonly rounds = input.required<BracketRound[]>();
  readonly interactive = input(false);
  readonly play = output<MatchPlay>();

  protected canPick(match: BracketMatch): boolean {
    return this.interactive() && isPlayable(match);
  }

  protected open(match: BracketMatch): void {
    if (!this.canPick(match) || match.id === null || !match.slot1 || !match.slot2) {
      return;
    }
    this.play.emit({ matchId: match.id, player1: match.slot1, player2: match.slot2 });
  }
}
