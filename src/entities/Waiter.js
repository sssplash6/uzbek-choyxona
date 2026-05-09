import { WAITER_SPEED } from '../constants.js';

export class Waiter {
  constructor(startRow, startCol) {
    this.gridPos = { row: startRow, col: startCol };
    this.path = [];
    this.tileProgress = 0;
    this.state = 'Idle';
    this.carrying = null;
    this._pendingAction = null;
  }

  setPath(tiles, onArrival = null) {
    this.path = [...tiles];
    this.tileProgress = 0;
    this._pendingAction = onArrival;
    if (tiles.length > 0) {
      this.state = 'Moving';
    } else if (onArrival) {
      onArrival();
    }
  }

  update(deltaMs) {
    if (this.path.length === 0) return;

    this.tileProgress += WAITER_SPEED * (deltaMs / 1000);

    while (this.tileProgress >= 1 && this.path.length > 0) {
      this.tileProgress -= 1;
      this.gridPos = this.path.shift();
    }

    if (this.path.length === 0) {
      this.tileProgress = 0;
      this.state = 'Idle';
      if (this._pendingAction) {
        const action = this._pendingAction;
        this._pendingAction = null;
        action();
      }
    }
  }

  getInterpolatedPos() {
    if (this.path.length === 0) return { ...this.gridPos };
    const next = this.path[0];
    return {
      row: this.gridPos.row + (next.row - this.gridPos.row) * this.tileProgress,
      col: this.gridPos.col + (next.col - this.gridPos.col) * this.tileProgress,
    };
  }
}
