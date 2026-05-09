import { describe, it, expect, vi } from 'vitest';
import { Customer } from '../src/entities/Customer.js';

describe('Customer', () => {
  it('starts WaitingAtEntrance at given position with full patience', () => {
    const c = new Customer('c1', 12, 1);
    expect(c.id).toBe('c1');
    expect(c.state).toBe('WaitingAtEntrance');
    expect(c.gridPos).toEqual({ row: 12, col: 1 });
    expect(c.patience).toBe(100);
    expect(c.order).toBeNull();
    expect(c.assignedTable).toBeNull();
  });

  it('patience drains at 10 pts/sec in WaitingAtEntrance', () => {
    const c = new Customer('c1', 12, 1);
    c.update(1000);
    expect(c.patience).toBeCloseTo(90);
  });

  it('patience drains in WaitingForOrder state', () => {
    const c = new Customer('c1', 12, 1);
    c.state = 'WaitingForOrder';
    c.update(1000);
    expect(c.patience).toBeCloseTo(90);
  });

  it('patience drains in WaitingForFood state', () => {
    const c = new Customer('c1', 12, 1);
    c.state = 'WaitingForFood';
    c.update(1000);
    expect(c.patience).toBeCloseTo(90);
  });

  it('patience does NOT drain while Eating', () => {
    const c = new Customer('c1', 12, 1);
    c.state = 'Eating';
    c.update(1000);
    expect(c.patience).toBe(100);
  });

  it('patience does NOT drain while WalkingToTable', () => {
    const c = new Customer('c1', 12, 1);
    c.state = 'WalkingToTable';
    c.update(1000);
    expect(c.patience).toBe(100);
  });

  it('state becomes Angry when patience hits 0', () => {
    const c = new Customer('c1', 12, 1);
    c.update(10000); // 10 seconds drains 100 patience
    expect(c.patience).toBe(0);
    expect(c.state).toBe('Angry');
  });

  it('path is cleared when going Angry', () => {
    const c = new Customer('c1', 12, 1);
    c.setPath([{ row: 11, col: 1 }, { row: 10, col: 1 }]);
    c.update(10000);
    expect(c.state).toBe('Angry');
    expect(c.path).toHaveLength(0);
  });

  it('moves along path at customer speed (2 tiles/sec)', () => {
    const c = new Customer('c1', 12, 1);
    c.state = 'WalkingToTable';
    c.setPath([{ row: 11, col: 1 }, { row: 10, col: 1 }]);
    c.update(500); // 2 t/s × 0.5s = 1 tile
    expect(c.gridPos).toEqual({ row: 11, col: 1 });
  });

  it('eating timer transitions to ReadyToPay after EAT_DURATION', () => {
    const c = new Customer('c1', 12, 1);
    c.state = 'Eating';
    c.update(5000); // EAT_DURATION = 5000ms
    expect(c.state).toBe('ReadyToPay');
  });

  it('eating timer does not transition before EAT_DURATION', () => {
    const c = new Customer('c1', 12, 1);
    c.state = 'Eating';
    c.update(4999);
    expect(c.state).toBe('Eating');
  });

  it('getInterpolatedPos interpolates while moving', () => {
    const c = new Customer('c1', 12, 1);
    c.state = 'WalkingToTable';
    c.setPath([{ row: 11, col: 1 }]);
    c.update(250); // half a tile at 2 t/s
    const pos = c.getInterpolatedPos();
    expect(pos.row).toBeCloseTo(11.5);
  });
});
