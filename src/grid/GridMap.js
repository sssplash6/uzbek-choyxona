import { GRID_ROWS, GRID_COLS } from '../constants.js';

const TABLE_POSITIONS = [
  { row: 3, col: 4 },
  { row: 3, col: 10 },
  { row: 7, col: 4 },
  { row: 7, col: 10 },
];

const COUNTER_POS = { row: 1, col: 17 };
const ENTRANCE_POS = { row: 12, col: 1 };

const APPROACH_TILES = {
  '3,4':  { row: 4, col: 4 },
  '3,10': { row: 4, col: 10 },
  '7,4':  { row: 8, col: 4 },
  '7,10': { row: 8, col: 10 },
  '1,17': { row: 2, col: 17 },
};

function buildGrid() {
  const grid = Array.from({ length: GRID_ROWS }, () =>
    Array.from({ length: GRID_COLS }, () => ({ type: 'floor', walkable: true, occupied: false }))
  );

  // Perimeter walls
  for (let c = 0; c < GRID_COLS; c++) {
    grid[0][c] = { type: 'wall', walkable: false, occupied: false };
    grid[GRID_ROWS - 1][c] = { type: 'wall', walkable: false, occupied: false };
  }
  for (let r = 0; r < GRID_ROWS; r++) {
    grid[r][0] = { type: 'wall', walkable: false, occupied: false };
    grid[r][GRID_COLS - 1] = { type: 'wall', walkable: false, occupied: false };
  }

  // Entrance
  grid[ENTRANCE_POS.row][ENTRANCE_POS.col] = { type: 'entrance', walkable: true, occupied: false };

  // Tables
  for (const { row, col } of TABLE_POSITIONS) {
    grid[row][col] = { type: 'table', walkable: false, occupied: false };
  }

  // Counter
  grid[COUNTER_POS.row][COUNTER_POS.col] = { type: 'counter', walkable: false, occupied: false };

  return grid;
}

export class GridMap {
  constructor() {
    this._grid = buildGrid();
  }

  getTile(row, col) {
    return this._grid[row][col];
  }

  isWalkable(row, col) {
    return this._grid[row][col].walkable;
  }

  getApproachTile(row, col) {
    return APPROACH_TILES[`${row},${col}`] ?? null;
  }

  setOccupied(row, col, occupied) {
    this._grid[row][col].occupied = occupied;
  }

  getEntrancePos() {
    return { ...ENTRANCE_POS };
  }

  getCounterPos() {
    return { ...COUNTER_POS };
  }

  getTablePositions() {
    return TABLE_POSITIONS.map(t => ({ ...t }));
  }

  toNumericGrid() {
    return this._grid.map(row => row.map(tile => (tile.walkable ? 0 : 1)));
  }
}
