import * as Phaser from 'phaser';

import {
  COLORS,
  GAME_HEIGHT,
  GAME_WIDTH,
  PLAYER_SPEED,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../constants';

export class PlayScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Image;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private movementKeys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };

  constructor() {
    super('PlayScene');
  }

  create(): void {
    this.createWorld();
    this.createPlayer();
    this.configureCamera();
    this.configureInput();
    this.createHud();
  }

  update(): void {
    this.updateMovement();
    this.updateAim();
  }

  private createWorld(): void {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.add.tileSprite(0, 0, WORLD_WIDTH, WORLD_HEIGHT, 'ground')
      .setOrigin(0)
      .setDepth(-10);

    const boundary = this.add.graphics();
    boundary.lineStyle(8, 0x52675a, 1);
    boundary.strokeRect(4, 4, WORLD_WIDTH - 8, WORLD_HEIGHT - 8);
    boundary.setDepth(-5);
  }

  private createPlayer(): void {
    this.player = this.physics.add.image(
      WORLD_WIDTH / 2,
      WORLD_HEIGHT / 2,
      'player',
    );

    this.player.setCircle(16, 8, 8);
    this.player.setCollideWorldBounds(true);
    this.player.setDepth(10);
    this.player.setMaxVelocity(PLAYER_SPEED);
  }

  private configureCamera(): void {
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
  }

  private configureInput(): void {
    const keyboard = this.input.keyboard;

    if (!keyboard) {
      throw new Error('Keyboard input is unavailable.');
    }

    this.cursors = keyboard.createCursorKeys();
    this.movementKeys = keyboard.addKeys('W,A,S,D') as typeof this.movementKeys;
  }

  private updateMovement(): void {
    const direction = new Phaser.Math.Vector2(0, 0);

    if (this.cursors.left.isDown || this.movementKeys.A.isDown) {
      direction.x -= 1;
    }

    if (this.cursors.right.isDown || this.movementKeys.D.isDown) {
      direction.x += 1;
    }

    if (this.cursors.up.isDown || this.movementKeys.W.isDown) {
      direction.y -= 1;
    }

    if (this.cursors.down.isDown || this.movementKeys.S.isDown) {
      direction.y += 1;
    }

    direction.normalize();

    this.player.setVelocity(
      direction.x * PLAYER_SPEED,
      direction.y * PLAYER_SPEED,
    );
  }

  private updateAim(): void {
    const pointer = this.input.activePointer;
    const worldPointer = this.cameras.main.getWorldPoint(pointer.x, pointer.y);

    this.player.setRotation(
      Phaser.Math.Angle.Between(
        this.player.x,
        this.player.y,
        worldPointer.x,
        worldPointer.y,
      ) + Math.PI / 2,
    );
  }

  private createHud(): void {
    this.add.text(24, 22, 'LAST LIGHT', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: COLORS.accent,
      letterSpacing: 2,
    }).setScrollFactor(0).setDepth(100);

    this.add.text(24, 54, 'WASD / ARROW KEYS  ·  MOVE\nMOUSE  ·  AIM', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '12px',
      color: '#a5b5aa',
      lineSpacing: 7,
    }).setScrollFactor(0).setDepth(100);

    this.add.text(GAME_WIDTH - 24, GAME_HEIGHT - 28, 'PROTOTYPE BUILD  ·  LEVEL 01', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '11px',
      color: '#718077',
      letterSpacing: 1,
    }).setOrigin(1, 1).setScrollFactor(0).setDepth(100);
  }
}
