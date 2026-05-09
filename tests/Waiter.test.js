import { describe, it, expect, vi } from 'vitest';
import { Waiter } from '../src/entities/Waiter.js';

describe('Waiter', () => {
  it('starts Idle at given position', () => {
    const w = new Waiter(12, 1);
    expect(w.state).toBe('Idle');
    expect(w.gridPos).toEqual({ row: 12, col: 1 });
    expect(w.carrying).toBeNull();
    expect(w.path).toHaveLength(0);
  });

  it('setPath with tiles sets state to Moving', () => {
    const w = new Waiter(12, 1);
    w.setPath([{ row: 11, col: 1 }, { row: 10, col: 1 }]);
    expect(w.state).toBe('Moving');
    expect(w.path).toHaveLength(2);
  });

  it('setPath with empty array stays Idle', () => {
    const w = new Waiter(5, 5);
    w.setPath([]);
    expect(w.state).toBe('Idle');
  });

  it('update advances along path at correct speed (4 tiles/sec)', () => {
    const w = new Waiter(5, 5);
    // Path: move from (5,5) to (4,5) to (3,5) — exclude start
    w.setPath([{ row: 4, col: 5 }, { row: 3, col: 5 }]);
    // 250ms at 4 tiles/sec = 1 tile
    w.update(250);
    expect(w.gridPos).toEqual({ row: 4, col: 5 });
    expect(w.path).toHaveLength(1);
    expect(w.state).toBe('Moving');
  });

  it('waiter reaches destination after full path traversal', () => {
    const w = new Waiter(5, 5);
    w.setPath([{ row: 4, col: 5 }]);
    w.update(250); // 1 tile at 4 t/s
    expect(w.gridPos).toEqual({ row: 4, col: 5 });
    expect(w.path).toHaveLength(0);
    expect(w.state).toBe('Idle');
  });

  it('calls onArrival callback when path is complete', () => {
    const w = new Waiter(5, 5);
    const cb = vi.fn();
    w.setPath([{ row: 4, col: 5 }], cb);
    w.update(250);
    expect(cb).toHaveBeenCalledOnce();
  });

  it('does not call onArrival before path is complete', () => {
    const w = new Waiter(5, 5);
    const cb = vi.fn();
    w.setPath([{ row: 4, col: 5 }, { row: 3, col: 5 }], cb);
    w.update(250); // moves 1 tile, 1 remaining
    expect(cb).not.toHaveBeenCalled();
  });

  it('getInterpolatedPos returns exact gridPos when stopped', () => {
    const w = new Waiter(5, 5);
    expect(w.getInterpolatedPos()).toEqual({ row: 5, col: 5 });
  });

  it('getInterpolatedPos interpolates between tiles while moving', () => {
    const w = new Waiter(5, 5);
    w.setPath([{ row: 4, col: 5 }]);
    w.update(125); // half a tile at 4 t/s
    const pos = w.getInterpolatedPos();
    expect(pos.row).toBeCloseTo(4.5);
    expect(pos.col).toBeCloseTo(5);
  });
});
