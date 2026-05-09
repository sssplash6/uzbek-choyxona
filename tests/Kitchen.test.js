import { describe, it, expect, vi } from 'vitest';
import { Kitchen } from '../src/systems/Kitchen.js';

describe('Kitchen', () => {
  it('starts with no orders', () => {
    const k = new Kitchen();
    expect(k.getReadyOrders()).toHaveLength(0);
    expect(k.orders).toHaveLength(0);
  });

  it('placeOrder adds an order', () => {
    const k = new Kitchen();
    k.placeOrder('c1', 'samsa');
    expect(k.orders).toHaveLength(1);
    expect(k.orders[0]).toMatchObject({ customerId: 'c1', dish: 'samsa', ready: false });
  });

  it('samsa is ready after 3000ms', () => {
    const k = new Kitchen();
    k.placeOrder('c1', 'samsa');
    k.update(3000);
    expect(k.getReadyOrders()[0]).toMatchObject({ customerId: 'c1', dish: 'samsa', ready: true });
  });

  it('samsa is NOT ready before 3000ms', () => {
    const k = new Kitchen();
    k.placeOrder('c1', 'samsa');
    k.update(2999);
    expect(k.getReadyOrders()).toHaveLength(0);
  });

  it('plov is ready after 5000ms', () => {
    const k = new Kitchen();
    k.placeOrder('c1', 'plov');
    k.update(5000);
    expect(k.getReadyOrders()).toHaveLength(1);
  });

  it('plov is NOT ready before 5000ms', () => {
    const k = new Kitchen();
    k.placeOrder('c1', 'plov');
    k.update(4999);
    expect(k.getReadyOrders()).toHaveLength(0);
  });

  it('calls onFoodReady callback when order completes', () => {
    const k = new Kitchen();
    const cb = vi.fn();
    k.onFoodReady = cb;
    k.placeOrder('c1', 'samsa');
    k.update(3000);
    expect(cb).toHaveBeenCalledWith('c1', 'samsa');
  });

  it('removeOrder removes the order by customerId', () => {
    const k = new Kitchen();
    k.placeOrder('c1', 'samsa');
    k.update(3000);
    k.removeOrder('c1');
    expect(k.orders).toHaveLength(0);
  });

  it('getReadyOrders returns only ready orders', () => {
    const k = new Kitchen();
    k.placeOrder('c1', 'samsa');
    k.placeOrder('c2', 'plov');
    k.update(3000); // samsa done, plov not yet
    const ready = k.getReadyOrders();
    expect(ready).toHaveLength(1);
    expect(ready[0].customerId).toBe('c1');
  });

  it('does not call onFoodReady twice for the same order', () => {
    const k = new Kitchen();
    const cb = vi.fn();
    k.onFoodReady = cb;
    k.placeOrder('c1', 'samsa');
    k.update(3000);
    k.update(3000); // second tick should not re-fire
    expect(cb).toHaveBeenCalledOnce();
  });
});
