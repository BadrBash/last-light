import * as Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create(): void {
    this.createPlayerTexture();
    this.createGroundTexture();
    this.createZombieTexture();
    this.createBulletTexture();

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

  private createZombieTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    graphics.fillStyle(0x7b3838, 1);
    graphics.fillCircle(22, 22, 18);
    graphics.lineStyle(3, 0x2c1717, 1);
    graphics.strokeCircle(22, 22, 18);
    graphics.fillStyle(0xd9b4a1, 1);
    graphics.fillCircle(15, 17, 3);
    graphics.fillCircle(28, 17, 3);
    graphics.fillStyle(0x271616, 1);
    graphics.fillRect(15, 27, 14, 4);

    graphics.generateTexture('zombie', 44, 44);
    graphics.destroy();
  }

  private createBulletTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    graphics.fillStyle(0xf3e6a8, 1);
    graphics.fillCircle(5, 5, 4);
    graphics.generateTexture('sniper-round', 10, 10);
    graphics.destroy();
  }
}
