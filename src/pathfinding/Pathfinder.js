import EasyStar from 'easystarjs';
import { GridMap } from '../grid/GridMap.js';

export class Pathfinder {
  constructor(gridMap) {
    this._easystar = new EasyStar.js();
    this._easystar.setGrid(gridMap.toNumericGrid());
    this._easystar.setAcceptableTiles([0]);
    this._easystar.enableSync(); // compute fully in one calculate() call for our small grid
  }

  findPath(fromRow, fromCol, toRow, toCol) {
    if (fromRow === toRow && fromCol === toCol) {
      return Promise.resolve([{ row: fromRow, col: fromCol }]);
    }

    return new Promise((resolve, reject) => {
      this._easystar.findPath(fromCol, fromRow, toCol, toRow, (path) => {
        if (!path) {
          reject(new Error('No path found'));
          return;
        }
        resolve(path.map(p => ({ row: p.y, col: p.x })));
      });
      this._easystar.calculate();
    });
  }

  // Call once per game tick for incremental async pathfinding (not needed with enableSync, but kept for API consistency)
  tick() {
    this._easystar.calculate();
  }
}
