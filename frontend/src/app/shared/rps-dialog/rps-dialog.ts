import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import { ParticipantSummary } from '../../core/models';
import { DuelResult, MOVES, Move, duel, moveOption } from '../../core/rps';

export interface RpsDialogData {
  player1: ParticipantSummary;
  player2: ParticipantSummary;
  /** Player that was clicked on the bracket: offered as the manual winner. */
  picked: ParticipantSummary;
}

/**
 * intro: choose between playing or giving the win by hand.
 * player1 / player2: each player picks a move while the other one looks away (hot seat).
 * reveal: both moves are shown; a tie sends the game back to player1.
 */
type Step = 'intro' | 'player1' | 'player2' | 'reveal';

/** Decides a match with rock, paper, scissors. Closes with the winner, or nothing if cancelled. */
@Component({
  selector: 'app-rps-dialog',
  imports: [MatButtonModule, MatDialogModule],
  templateUrl: './rps-dialog.html',
  styleUrl: './rps-dialog.css',
})
export class RpsDialog {
  protected readonly data = inject<RpsDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject<MatDialogRef<RpsDialog, ParticipantSummary>>(MatDialogRef);

  protected readonly moves = MOVES;
  protected readonly step = signal<Step>('intro');
  protected readonly move1 = signal<Move | null>(null);
  protected readonly move2 = signal<Move | null>(null);
  protected readonly ties = signal(0);

  protected readonly result = computed<DuelResult | null>(() => {
    const move1 = this.move1();
    const move2 = this.move2();
    return move1 && move2 ? duel(move1, move2) : null;
  });
  protected readonly winner = computed(() => {
    const result = this.result();
    if (result === 1) return this.data.player1;
    if (result === 2) return this.data.player2;
    return null;
  });

  protected readonly option = moveOption;

  protected play(): void {
    this.move1.set(null);
    this.move2.set(null);
    this.step.set('player1');
  }

  protected choose(move: Move): void {
    if (this.step() === 'player1') {
      this.move1.set(move);
      this.step.set('player2');
      return;
    }
    this.move2.set(move);
    if (this.result() === 0) {
      this.ties.update((ties) => ties + 1);
    }
    this.step.set('reveal');
  }

  protected close(winner?: ParticipantSummary): void {
    this.dialogRef.close(winner);
  }
}
