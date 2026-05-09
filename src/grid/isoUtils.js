import { TILE_W, TILE_H } from '../constants.js';

export function toScreen(row, col) {
  return {
    x: (col - row) * (TILE_W / 2),
    y: (col + row) * (TILE_H / 2),
  };
}

export function toGrid(screenX, screenY) {
  return {
    col: Math.round((screenX / (TILE_W / 2) + screenY / (TILE_H / 2)) / 2),
    row: Math.round((screenY / (TILE_H / 2) - screenX / (TILE_W / 2)) / 2),
  };
}
