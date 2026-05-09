import { describe, it, expect, vi } from 'vitest';
import { GridMap } from '../src/grid/GridMap.js';
import { Pathfinder } from '../src/pathfinding/Pathfinder.js';
import { Waiter } from '../src/entities/Waiter.js';
import { Customer } from '../src/entities/Customer.js';
import { Kitchen } from '../src/systems/Kitchen.js';
import { InteractionSystem } from '../src/systems/InteractionSystem.js';
import { toScreen } from '../src/grid/isoUtils.js';

function setup() {
  const gridMap = new GridMap();
  const pathfinder = new Pathfinder(gridMap);
  const waiter = new Waiter(12, 1);
  const kitchen = new Kitchen();
  const system = new InteractionSystem(gridMap, pathfinder);
  return { gridMap, pathfinder, waiter, kitchen, system };
}

describe('InteractionSystem', () => {
  it('clicking walkable floor tile starts waiter movement', async () => {
    const { waiter, kitchen, system } = setup();
    const { x, y } = toScreen(6, 6);
    await system.handleClick(x, y, waiter, [], kitchen);
    expect(waiter.state).toBe('Moving');
    expect(waiter.path.length).toBeGreaterThan(0);
  });

  it('clicking a WaitingAtEntrance customer enters seating flow', async () => {
    const { waiter, kitchen, system } = setup();
    const customer = new Customer('c1', 12, 1);
    const { x, y } = toScreen(12, 1);
    await system.handleClick(x, y, waiter, [customer], kitchen);
    expect(system.pendingSeating).not.toBeNull();
    expect(waiter.state).toBe('SeatingCustomer');
  });

  it('clicking floor tile during seating flow cancels seating', async () => {
    const { waiter, kitchen, system } = setup();
    const customer = new Customer('c1', 12, 1);
    // Enter seating flow
    const { x: cx, y: cy } = toScreen(12, 1);
    await system.handleClick(cx, cy, waiter, [customer], kitchen);
    expect(system.pendingSeating).not.toBeNull();
    // Click floor — cancel
    const { x: fx, y: fy } = toScreen(6, 6);
    await system.handleClick(fx, fy, waiter, [customer], kitchen);
    expect(system.pendingSeating).toBeNull();
    expect(waiter.state).toBe('Idle');
  });

  it('clicking an empty table during seating flow sets customer assignedTable', async () => {
    const { waiter, kitchen, system } = setup();
    const customer = new Customer('c1', 12, 1);
    // Enter seating flow
    const { x: cx, y: cy } = toScreen(12, 1);
    await system.handleClick(cx, cy, waiter, [customer], kitchen);
    // Click table at (3, 4)
    const { x: tx, y: ty } = toScreen(3, 4);
    await system.handleClick(tx, ty, waiter, [customer], kitchen);
    // Waiter walks to approach; on arrival customer gets assignedTable
    // Simulate waiter arrival by draining its path
    const steps = waiter.path.length;
    for (let i = 0; i < steps; i++) waiter.update(250);
    expect(customer.assignedTable).toEqual({ row: 3, col: 4 });
  });

  it('waiter picks up ready food from counter', async () => {
    const { waiter, kitchen, system } = setup();
    kitchen.placeOrder('c1', 'samsa');
    kitchen.update(3000); // samsa ready
    waiter.gridPos = { row: 5, col: 5 };
    const { x, y } = toScreen(1, 17); // click the counter tile
    await system.handleClick(x, y, waiter, [], kitchen);
    // Drain waiter path
    const steps = waiter.path.length;
    for (let i = 0; i < steps; i++) waiter.update(250);
    expect(waiter.carrying).toBe('samsa');
    expect(kitchen.orders).toHaveLength(0);
  });
});
