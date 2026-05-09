import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene.js';

new Phaser.Game({
  type: Phaser.AUTO,
  width: 900,
  height: 620,
  backgroundColor: '#111111',
  scene: [GameScene],
  parent: document.body,
});
