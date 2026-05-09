import { describe, it, expect, beforeEach } from 'vitest';
import { GridMap } from '../src/grid/GridMap.js';

describe('GridMap', () => {
  let map;
  beforeEach(() => { map = new GridMap(); });

  it('perimeter tiles are walls', () => {
    expect(map.getTile(0, 0).type).toBe('wall');
    expect(map.getTile(13, 19).type).toBe('wall');
    expect(map.getTile(0, 10).type).toBe('wall');
    expect(map.getTile(7, 0).type).toBe('wall');
  });

  it('entrance tile is at (12, 1)', () => {
    expect(map.getTile(12, 1).type).toBe('entrance');
    expect(map.isWalkable(12, 1)).toBe(true);
  });

  it('counter tile is at (1, 17)', () => {
    expect(map.getTile(1, 17).type).toBe('counter');
    expect(map.isWalkable(1, 17)).toBe(false);
  });

  it('tables are at (3,4), (3,10), (7,4), (7,10)', () => {
    for (const [r, c] of [[3,4],[3,10],[7,4],[7,10]]) {
      expect(map.getTile(r, c).type).toBe('table');
      expect(map.isWalkable(r, c)).toBe(false);
    }
  });

  it('floor tiles are walkable', () => {
    expect(map.isWalkable(5, 5)).toBe(true);
    expect(map.getTile(5, 5).type).toBe('floor');
  });

  it('walls are not walkable', () => {
    expect(map.isWalkable(0, 0)).toBe(false);
  });

  it('getApproachTile returns correct tile for each table', () => {
    expect(map.getApproachTile(3, 4)).toEqual({ row: 4, col: 4 });
    expect(map.getApproachTile(3, 10)).toEqual({ row: 4, col: 10 });
    expect(map.getApproachTile(7, 4)).toEqual({ row: 8, col: 4 });
    expect(map.getApproachTile(7, 10)).toEqual({ row: 8, col: 10 });
  });

  it('getApproachTile returns correct tile for counter', () => {
    expect(map.getApproachTile(1, 17)).toEqual({ row: 2, col: 17 });
  });

  it('setOccupied marks table tile', () => {
    map.setOccupied(3, 4, true);
    expect(map.getTile(3, 4).occupied).toBe(true);
    map.setOccupied(3, 4, false);
    expect(map.getTile(3, 4).occupied).toBe(false);
  });

  it('getEntrancePos returns (12, 1)', () => {
    expect(map.getEntrancePos()).toEqual({ row: 12, col: 1 });
  });

  it('getCounterPos returns (1, 17)', () => {
    expect(map.getCounterPos()).toEqual({ row: 1, col: 17 });
  });

  it('getTablePositions returns 4 tables', () => {
    const tables = map.getTablePositions();
    expect(tables).toHaveLength(4);
    expect(tables).toContainEqual({ row: 3, col: 4 });
  });

  it('toNumericGrid has 0 for walkable and 1 for blocked', () => {
    const numeric = map.toNumericGrid();
    expect(numeric[0][0]).toBe(1);   // wall
    expect(numeric[5][5]).toBe(0);   // floor
    expect(numeric[3][4]).toBe(1);   // table
    expect(numeric[12][1]).toBe(0);  // entrance
  });
});
