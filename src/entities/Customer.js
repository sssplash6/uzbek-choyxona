import { CUSTOMER_SPEED, PATIENCE_MAX, PATIENCE_DRAIN, EAT_DURATION } from '../constants.js';

const WAITING_STATES = new Set(['WaitingAtEntrance', 'WaitingForOrder', 'WaitingForFood']);

export class Customer {
  constructor(id, startRow, startCol) {
    this.id = id;
    this.gridPos = { row: startRow, col: startCol };
    this.path = [];
    this.tileProgress = 0;
    this.state = 'WaitingAtEntrance';
    this.patience = PATIENCE_MAX;
    this.order = null;
    this.assignedTable = null;
    this._eatElapsed = 0;
    this._pendingAction = null;
  }

  setPath(tiles, onArrival = null) {
    this.path = [...tiles];
    this.tileProgress = 0;
    this._pendingAction = onArrival;
    if (tiles.length === 0 && onArrival) onArrival();
  }

  update(deltaMs) {
    // Patience drain
    if (WAITING_STATES.has(this.state)) {
      this.patience -= PATIENCE_DRAIN * (deltaMs / 1000);
      if (this.patience <= 0) {
        this.patience = 0;
        this.state = 'Angry';
        this.path = [];
        this._pendingAction = null;
        return;
      }
    }

    // Eating timer
    if (this.state === 'Eating') {
      this._eatElapsed += deltaMs;
      if (this._eatElapsed >= EAT_DURATION) {
        this._eatElapsed = 0;
        this.state = 'ReadyToPay';
      }
    }

    // Movement
    if (this.path.length === 0) return;

    this.tileProgress += CUSTOMER_SPEED * (deltaMs / 1000);

    while (this.tileProgress >= 1 && this.path.length > 0) {
      this.tileProgress -= 1;
      this.gridPos = this.path.shift();
    }

    if (this.path.length === 0) {
      this.tileProgress = 0;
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
