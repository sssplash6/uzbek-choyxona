import { toGrid } from '../grid/isoUtils.js';
import { GRID_ROWS, GRID_COLS } from '../constants.js';

export class InteractionSystem {
  constructor(gridMap, pathfinder) {
    this._gridMap = gridMap;
    this._pathfinder = pathfinder;
    this.pendingSeating = null;
  }

  async handleClick(screenX, screenY, waiter, customers, kitchen) {
    const { row, col } = toGrid(screenX, screenY);
    if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) return;

    const tile = this._gridMap.getTile(row, col);
    const clickedCustomer = customers.find(c => {
      if (c.path.length !== 0) return false;
      if (c.gridPos.row === row && c.gridPos.col === col) return true;
      if (c.assignedTable && c.assignedTable.row === row && c.assignedTable.col === col) return true;
      return false;
    });

    // Seating flow: waiting for table selection
    if (this.pendingSeating) {
      if (tile.type === 'floor' || tile.type === 'entrance') {
        this.pendingSeating = null;
        waiter.state = 'Idle';
        return;
      }
      if (tile.type === 'table' && !tile.occupied) {
        const { customer } = this.pendingSeating;
        this.pendingSeating = null;
        await this._seatCustomer(waiter, customer, { row, col });
        return;
      }
      return;
    }

    // Click on waiting customer — enter seating flow
    if (clickedCustomer?.state === 'WaitingAtEntrance') {
      this.pendingSeating = { customer: clickedCustomer };
      waiter.state = 'SeatingCustomer';
      return;
    }

    // Click on customer wanting to order
    if (clickedCustomer?.state === 'WaitingForOrder') {
      await this._takeOrder(waiter, clickedCustomer, kitchen);
      return;
    }

    // Click counter with food ready and waiter not carrying
    if (tile.type === 'counter' && kitchen.getReadyOrders().length > 0 && !waiter.carrying) {
      await this._pickUpFood(waiter, kitchen);
      return;
    }

    // Click customer table to deliver food
    if (
      waiter.carrying &&
      clickedCustomer?.state === 'WaitingForFood' &&
      clickedCustomer.order === waiter.carrying
    ) {
      await this._deliverFood(waiter, clickedCustomer);
      return;
    }

    // Click table of customer ready to pay
    if (clickedCustomer?.state === 'ReadyToPay') {
      await this._collectPayment(waiter, clickedCustomer);
      return;
    }

    // Default: walk to tile
    if (tile.walkable) {
      const path = await this._pathfinder.findPath(
        waiter.gridPos.row, waiter.gridPos.col, row, col
      );
      waiter.setPath(path.slice(1));
    }
  }

  async _seatCustomer(waiter, customer, tablePos) {
    const approach = this._gridMap.getApproachTile(tablePos.row, tablePos.col);
    const waiterPath = await this._pathfinder.findPath(
      waiter.gridPos.row, waiter.gridPos.col,
      approach.row, approach.col
    );
    waiter.state = 'SeatingCustomer';
    waiter.setPath(waiterPath.slice(1), () => {
      if (customer.state !== 'WaitingAtEntrance') return;  // customer left (angry/left) between clicks
      customer.assignedTable = tablePos;
      this._gridMap.setOccupied(tablePos.row, tablePos.col, true);
      customer.state = 'WalkingToTable';
      this._pathfinder.findPath(
        customer.gridPos.row, customer.gridPos.col,
        approach.row, approach.col
      ).then(customerPath => {
        customer.setPath(customerPath.slice(1), () => {
          customer.gridPos = { ...approach };
          customer.state = 'WaitingForOrder';
        });
      }).catch(console.error);
    });
  }

  async _takeOrder(waiter, customer, kitchen) {
    const approach = this._gridMap.getApproachTile(
      customer.assignedTable.row, customer.assignedTable.col
    );
    const path = await this._pathfinder.findPath(
      waiter.gridPos.row, waiter.gridPos.col,
      approach.row, approach.col
    );
    waiter.state = 'TakingOrder';
    waiter.setPath(path.slice(1), () => {
      customer.order = Math.random() < 0.5 ? 'plov' : 'samsa';
      customer.state = 'WaitingForFood';
      kitchen.placeOrder(customer.id, customer.order);
      waiter.state = 'Idle';
    });
  }

  async _pickUpFood(waiter, kitchen) {
    const counterPos = this._gridMap.getCounterPos();
    const approach = this._gridMap.getApproachTile(counterPos.row, counterPos.col);
    const path = await this._pathfinder.findPath(
      waiter.gridPos.row, waiter.gridPos.col,
      approach.row, approach.col
    );
    waiter.state = 'PickingUpFood';
    waiter.setPath(path.slice(1), () => {
      const readyOrders = kitchen.getReadyOrders();
      if (readyOrders.length === 0) { waiter.state = 'Idle'; return; }
      const order = readyOrders[0];
      kitchen.removeOrder(order.customerId);
      waiter.carrying = order.dish;
      waiter.state = 'Idle';
    });
  }

  async _deliverFood(waiter, customer) {
    const approach = this._gridMap.getApproachTile(
      customer.assignedTable.row, customer.assignedTable.col
    );
    const path = await this._pathfinder.findPath(
      waiter.gridPos.row, waiter.gridPos.col,
      approach.row, approach.col
    );
    waiter.state = 'DeliveringFood';
    waiter.setPath(path.slice(1), () => {
      customer.state = 'Eating';
      waiter.carrying = null;
      waiter.state = 'Idle';
    });
  }

  async _collectPayment(waiter, customer) {
    const approach = this._gridMap.getApproachTile(
      customer.assignedTable.row, customer.assignedTable.col
    );
    const path = await this._pathfinder.findPath(
      waiter.gridPos.row, waiter.gridPos.col,
      approach.row, approach.col
    );
    waiter.state = 'CollectingPayment';
    waiter.setPath(path.slice(1), () => {
      this._gridMap.setOccupied(customer.assignedTable.row, customer.assignedTable.col, false);
      customer.state = 'Leaving'; // set synchronously to prevent re-entry
      const entrance = this._gridMap.getEntrancePos();
      this._pathfinder.findPath(
        customer.gridPos.row, customer.gridPos.col,
        entrance.row, entrance.col
      ).then(exitPath => {
        customer.setPath(exitPath.slice(1), () => { customer.state = 'Despawned'; });
      }).catch(console.error);
      waiter.state = 'Idle';
    });
  }
}
