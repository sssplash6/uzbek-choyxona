import { PLOV_COOK_TIME, SAMSA_COOK_TIME } from '../constants.js';

export class Kitchen {
  constructor() {
    this.orders = [];
    this.onFoodReady = null;
  }

  placeOrder(customerId, dish) {
    const cookTime = dish === 'plov' ? PLOV_COOK_TIME : SAMSA_COOK_TIME;
    this.orders.push({ customerId, dish, elapsed: 0, cookTime, ready: false });
  }

  update(deltaMs) {
    for (const order of this.orders) {
      if (order.ready) continue;
      order.elapsed += deltaMs;
      if (order.elapsed >= order.cookTime) {
        order.ready = true;
        if (this.onFoodReady) this.onFoodReady(order.customerId, order.dish);
      }
    }
  }

  getReadyOrders() {
    return this.orders.filter(o => o.ready);
  }

  removeOrder(customerId) {
    this.orders = this.orders.filter(o => o.customerId !== customerId);
  }
}
