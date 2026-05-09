// tests/Pathfinder.test.js
import { describe, it, expect, beforeEach } from 'vitest';
import { GridMap } from '../src/grid/GridMap.js';
import { Pathfinder } from '../src/pathfinding/Pathfinder.js';

describe('Pathfinder', () => {
  let pathfinder;
  beforeEach(() => {
    pathfinder = new Pathfinder(new GridMap());
  });

  it('finds a path from entrance to table 1 approach', async () => {
    const path = await pathfinder.findPath(12, 1, 4, 4);
    expect(path.length).toBeGreaterThan(0);
    expect(path[0]).toEqual({ row: 12, col: 1 });
    expect(path[path.length - 1]).toEqual({ row: 4, col: 4 });
  });

  it('finds a path from entrance to counter approach', async () => {
    const path = await pathfinder.findPath(12, 1, 2, 17);
    expect(path.length).toBeGreaterThan(0);
    expect(path[path.length - 1]).toEqual({ row: 2, col: 17 });
  });

  it('returns single-tile path when start equals end', async () => {
    const path = await pathfinder.findPath(5, 5, 5, 5);
    expect(path).toEqual([{ row: 5, col: 5 }]);
  });

  it('rejects when no path exists (target is a wall)', async () => {
    await expect(pathfinder.findPath(5, 5, 0, 0)).rejects.toThrow('No path found');
  });

  it('path tiles are all within grid bounds', async () => {
    const path = await pathfinder.findPath(12, 1, 8, 10);
    for (const { row, col } of path) {
      expect(row).toBeGreaterThanOrEqual(0);
      expect(row).toBeLessThan(14);
      expect(col).toBeGreaterThanOrEqual(0);
      expect(col).toBeLessThan(20);
    }
  });
});
