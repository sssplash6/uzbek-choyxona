import Phaser from 'phaser';
import { GridMap } from '../grid/GridMap.js';
import { Pathfinder } from '../pathfinding/Pathfinder.js';
import { Waiter } from '../entities/Waiter.js';
import { Customer } from '../entities/Customer.js';
import { Kitchen } from '../systems/Kitchen.js';
import { InteractionSystem } from '../systems/InteractionSystem.js';
import { toScreen } from '../grid/isoUtils.js';
import {
  TILE_W, TILE_H, GRID_ROWS, GRID_COLS,
  CUSTOMER_SPAWN_INTERVAL, MAX_CUSTOMERS,
} from '../constants.js';

const TILE_COLORS = {
  wall:     0x444444,
  floor:    0x2a2a2a,
  table:    0x6b3a1f,
  counter:  0x1a4a7a,
  entrance: 0x1a5c1a,
};

const OFFSET_X = 400;
const OFFSET_Y = 80;

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    this._gridMap    = new GridMap();
    this._pathfinder = new Pathfinder(this._gridMap);
    this._waiter     = new Waiter(12, 1);
    this._customers  = [];
    this._kitchen    = new Kitchen();
    this._interaction = new InteractionSystem(this._gridMap, this._pathfinder);
    this._spawnTimer = 0;
    this._customerId = 0;

    this._kitchen.onFoodReady = (customerId, dish) => {
      console.log(`[Kitchen] ${dish} ready for ${customerId} — click counter to pick up`);
    };

    this._graphics = this.add.graphics();
    this._statusText = this.add.text(8, 8, '', {
      fontSize: '11px', color: '#cccccc', lineSpacing: 2,
    });

    this.input.on('pointerdown', (pointer) => {
      const sx = pointer.x - OFFSET_X;
      const sy = pointer.y - OFFSET_Y;
      this._interaction.handleClick(sx, sy, this._waiter, this._customers, this._kitchen)
        .catch(console.error);
    });

    this._spawnCustomer();
  }

  _spawnCustomer() {
    const id = `c${++this._customerId}`;
    this._customers.push(new Customer(id, 12, 1));
    console.log(`[Spawn] ${id} waiting at entrance`);
  }

  update(_time, delta) {
    this._pathfinder.tick();
    this._waiter.update(delta);

    for (const c of this._customers) {
      c.update(delta);

      // Route angry customers to exit — set Leaving synchronously to prevent re-entry next frame
      if (c.state === 'Angry' && c.path.length === 0) {
        c.state = 'Leaving';
        const entrance = this._gridMap.getEntrancePos();
        this._pathfinder.findPath(c.gridPos.row, c.gridPos.col, entrance.row, entrance.col)
          .then(path => {
            c.setPath(path.slice(1), () => { c.state = 'Despawned'; });
          })
          .catch(() => { c.state = 'Despawned'; });
      }
    }

    this._customers = this._customers.filter(c => c.state !== 'Despawned');

    this._kitchen.update(delta);

    this._spawnTimer += delta;
    if (this._spawnTimer >= CUSTOMER_SPAWN_INTERVAL && this._customers.length < MAX_CUSTOMERS) {
      this._spawnTimer = 0;
      this._spawnCustomer();
    }

    this._render();
  }

  _render() {
    this._graphics.clear();

    // Grid tiles
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const tile = this._gridMap.getTile(row, col);
        const { x, y } = toScreen(row, col);
        const color = TILE_COLORS[tile.type] ?? TILE_COLORS.floor;
        this._graphics.fillStyle(color, 0.85);
        this._graphics.fillRect(OFFSET_X + x - TILE_W / 2, OFFSET_Y + y, TILE_W, TILE_H);
        this._graphics.lineStyle(1, 0x111111, 0.5);
        this._graphics.strokeRect(OFFSET_X + x - TILE_W / 2, OFFSET_Y + y, TILE_W, TILE_H);
      }
    }

    // Waiter (yellow circle)
    const wp = this._waiter.getInterpolatedPos();
    const { x: wx, y: wy } = toScreen(wp.row, wp.col);
    this._graphics.fillStyle(0xFFDD00, 1);
    this._graphics.fillCircle(OFFSET_X + wx, OFFSET_Y + wy + TILE_H / 2, 10);

    // Customers
    for (const c of this._customers) {
      const cp = c.getInterpolatedPos();
      const { x: cx, y: cy } = toScreen(cp.row, cp.col);
      const color = c.state === 'Angry' ? 0xFF3333
                  : c.state === 'Eating' ? 0x33FFAA
                  : 0x33AAFF;
      this._graphics.fillStyle(color, 1);
      this._graphics.fillCircle(OFFSET_X + cx, OFFSET_Y + cy + TILE_H / 2, 8);
    }

    // Status HUD
    const lines = [
      `Waiter: ${this._waiter.state}  carry=${this._waiter.carrying ?? '—'}  pos=(${this._waiter.gridPos.row},${this._waiter.gridPos.col})`,
      `Seating flow: ${this._interaction.pendingSeating ? 'click a table' : '—'}`,
      `Kitchen: ${this._kitchen.orders.length} order(s), ${this._kitchen.getReadyOrders().length} ready`,
      `Customers (${this._customers.length}):`,
      ...this._customers.map(c =>
        `  ${c.id} ${c.state} patience=${Math.floor(c.patience)} pos=(${c.gridPos.row},${c.gridPos.col})`
      ),
    ];
    this._statusText.setText(lines.join('\n'));
  }
}
