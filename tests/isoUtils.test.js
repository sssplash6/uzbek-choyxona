import { describe, it, expect } from 'vitest';
import { toScreen, toGrid } from '../src/grid/isoUtils.js';

const TILE_W = 64;
const TILE_H = 32;

describe('toScreen', () => {
  it('origin maps to (0, 0)', () => {
    expect(toScreen(0, 0)).toEqual({ x: 0, y: 0 });
  });

  it('col+1 shifts right and down', () => {
    expect(toScreen(0, 1)).toEqual({ x: TILE_W / 2, y: TILE_H / 2 });
  });

  it('row+1 shifts left and down', () => {
    expect(toScreen(1, 0)).toEqual({ x: -(TILE_W / 2), y: TILE_H / 2 });
  });

  it('row=2, col=4 produces correct offset', () => {
    expect(toScreen(2, 4)).toEqual({ x: (4 - 2) * (TILE_W / 2), y: (4 + 2) * (TILE_H / 2) });
  });
});

describe('toGrid (round-trip)', () => {
  it('converts screen back to grid for (5, 7)', () => {
    const { x, y } = toScreen(5, 7);
    const { row, col } = toGrid(x, y);
    expect(row).toBe(5);
    expect(col).toBe(7);
  });

  it('converts screen back to grid for (0, 0)', () => {
    const { x, y } = toScreen(0, 0);
    const { row, col } = toGrid(x, y);
    expect(row).toBe(0);
    expect(col).toBe(0);
  });

  it('converts screen back to grid for (12, 1)', () => {
    const { x, y } = toScreen(12, 1);
    const { row, col } = toGrid(x, y);
    expect(row).toBe(12);
    expect(col).toBe(1);
  });
});
