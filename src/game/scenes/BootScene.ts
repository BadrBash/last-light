import * as Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create(): void {
    this.createPlayerTexture();
    this.createGroundTexture();

    this.scene.start('MenuScene');
  }

  private createPlayerTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    graphics.fillStyle(0x8bd8ad, 1);
    graphics.fillCircle(24, 24, 19);

    graphics.lineStyle(3, 0x203b2d, 1);
    graphics.strokeCircle(24, 24, 19);

    graphics.fillStyle(0xe8fff1, 1);
    graphics.fillTriangle(24, 3, 15, 21, 33, 21);

    graphics.generateTexture('player', 48, 48);
    graphics.destroy();
  }

  private createGroundTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    graphics.fillStyle(0x111a16, 1);
    graphics.fillRect(0, 0, 96, 96);

    graphics.lineStyle(1, 0x1b2922, 0.8);
    graphics.strokeRect(0, 0, 96, 96);
    graphics.lineBetween(48, 0, 48, 96);
    graphics.lineBetween(0, 48, 96, 48);

    graphics.generateTexture('ground', 96, 96);
    graphics.destroy();
  }
}
