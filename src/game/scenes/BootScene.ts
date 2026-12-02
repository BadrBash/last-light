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
    this.createEnvironmentTextures();

    this.scene.start('MenuScene');
  }

  private createPlayerTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    // Ground shadow and boots.
    graphics.fillStyle(0x050807, 0.55);
    graphics.fillEllipse(25, 43, 34, 12);
    graphics.fillStyle(0x171d1a, 1);
    graphics.fillRoundedRect(12, 29, 9, 15, 3);
    graphics.fillRoundedRect(29, 29, 9, 15, 3);

    // Tactical jacket and backpack.
    graphics.fillStyle(0x35483d, 1);
    graphics.fillRoundedRect(8, 8, 34, 31, 9);
    graphics.fillStyle(0x71836b, 1);
    graphics.fillRoundedRect(14, 8, 22, 25, 7);
    graphics.fillStyle(0x26352d, 1);
    graphics.fillRoundedRect(4, 13, 10, 21, 4);
    graphics.fillRoundedRect(36, 13, 10, 21, 4);

    // Head, helmet and face shield.
    graphics.fillStyle(0xb88e6e, 1);
    graphics.fillCircle(25, 9, 8);
    graphics.fillStyle(0x1b2922, 1);
    graphics.fillEllipse(25, 5, 20, 11);
    graphics.fillStyle(0x9ac7b0, 1);
    graphics.fillRect(20, 8, 10, 2);

    // Rifle silhouette, angled forward.
    graphics.fillStyle(0x111713, 1);
    graphics.fillRoundedRect(20, 18, 31, 5, 2);
    graphics.fillRect(44, 16, 8, 3);
    graphics.fillRect(25, 21, 4, 9);

    graphics.lineStyle(2, 0x9db4a2, 0.9);
    graphics.strokeRoundedRect(8, 8, 34, 31, 9);
    graphics.generateTexture('player', 56, 48);
    graphics.destroy();
  }

  private createGroundTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    // Larger concrete slab with no repeating checkerboard in the centre.
    graphics.fillStyle(0x252d28, 1);
    graphics.fillRect(0, 0, 256, 256);

    // Very faint expansion joints only at the slab edges.
    graphics.lineStyle(2, 0x151d18, 0.34);
    graphics.strokeRect(1, 1, 254, 254);
    graphics.lineStyle(1, 0x39433b, 0.16);
    graphics.lineBetween(4, 5, 250, 5);
    graphics.lineBetween(5, 5, 5, 250);

    // Uneven weathering and patches of old concrete.
    graphics.fillStyle(0x111a15, 0.13);
    graphics.fillEllipse(42, 54, 70, 28);
    graphics.fillEllipse(188, 188, 82, 34);
    graphics.fillEllipse(126, 116, 48, 18);
    graphics.fillStyle(0x657064, 0.055);
    graphics.fillEllipse(178, 54, 92, 24);
    graphics.fillEllipse(48, 204, 66, 22);
    graphics.fillStyle(0x0c130f, 0.16);
    graphics.fillEllipse(224, 120, 34, 12);
    graphics.fillEllipse(84, 156, 42, 14);

    // Fine cracks, chips and scattered grit.
    graphics.lineStyle(2, 0x101713, 0.55);
    graphics.lineBetween(24, 24, 38, 42);
    graphics.lineBetween(38, 42, 31, 58);
    graphics.lineBetween(31, 58, 46, 72);
    graphics.lineBetween(164, 26, 151, 43);
    graphics.lineBetween(151, 43, 160, 57);
    graphics.lineBetween(208, 132, 194, 148);
    graphics.lineBetween(194, 148, 202, 165);
    graphics.lineBetween(74, 194, 88, 207);
    graphics.lineBetween(88, 207, 79, 226);
    graphics.lineStyle(1, 0x8a9385, 0.12);
    graphics.lineBetween(112, 30, 138, 28);
    graphics.lineBetween(18, 126, 42, 123);
    graphics.lineBetween(174, 226, 204, 222);

    graphics.fillStyle(0x0b100d, 0.28);
    graphics.fillCircle(62, 104, 2);
    graphics.fillCircle(138, 78, 2);
    graphics.fillCircle(224, 198, 3);
    graphics.fillCircle(112, 238, 2);
    graphics.fillCircle(188, 96, 2);

    graphics.generateTexture('ground', 256, 256);
    graphics.destroy();
  }

  private createZombieTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    graphics.fillStyle(0x050706, 0.6);
    graphics.fillEllipse(24, 43, 37, 12);
    graphics.fillStyle(0x252d28, 1);
    graphics.fillRoundedRect(10, 19, 28, 25, 9);
    graphics.fillStyle(0x53604d, 1);
    graphics.fillRoundedRect(12, 16, 25, 25, 9);
    graphics.fillStyle(0x6d795b, 1);
    graphics.fillCircle(24, 13, 12);

    // Torn shoulders and exposed wounds.
    graphics.fillStyle(0x354137, 1);
    graphics.fillTriangle(12, 25, 2, 34, 14, 36);
    graphics.fillTriangle(35, 25, 46, 34, 35, 38);
    graphics.fillStyle(0x7c3430, 1);
    graphics.fillCircle(15, 28, 4);
    graphics.fillCircle(31, 33, 3);

    // Eyes and broken mouth.
    graphics.fillStyle(0xd6c28b, 1);
    graphics.fillCircle(19, 12, 2.5);
    graphics.fillCircle(29, 12, 2.5);
    graphics.fillStyle(0x211816, 1);
    graphics.fillRect(19, 20, 11, 3);
    graphics.fillStyle(0x171b17, 1);
    graphics.fillRect(22, 21, 2, 4);
    graphics.lineStyle(2, 0x151b16, 1);
    graphics.strokeRoundedRect(10, 16, 28, 28, 9);

    graphics.generateTexture('zombie', 48, 48);
    graphics.destroy();
  }

  private createBulletTexture(): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });

    graphics.fillStyle(0xf6d98b, 0.25);
    graphics.fillCircle(7, 7, 7);
    graphics.fillStyle(0xffe7a5, 1);
    graphics.fillRoundedRect(2, 5, 10, 4, 2);
    graphics.generateTexture('sniper-round', 14, 14);
    graphics.destroy();
  }

  private createEnvironmentTextures(): void {
    this.createPropTexture('roof-vent', (graphics) => {
      graphics.fillStyle(0x080d0a, 0.55);
      graphics.fillEllipse(38, 65, 72, 18);
      graphics.fillStyle(0x303b34, 1);
      graphics.fillRoundedRect(8, 20, 60, 40, 5);
      graphics.fillStyle(0x566158, 1);
      graphics.fillRect(13, 15, 50, 8);
      graphics.fillStyle(0x1a231e, 1);
      for (let y = 28; y <= 50; y += 7) graphics.fillRect(15, y, 46, 3);
      graphics.lineStyle(2, 0x718073, 0.6);
      graphics.strokeRoundedRect(8, 20, 60, 40, 5);
    }, 76, 70);

    this.createPropTexture('supply-crate', (graphics) => {
      graphics.fillStyle(0x070a08, 0.55);
      graphics.fillEllipse(34, 58, 62, 15);
      graphics.fillStyle(0x46513d, 1);
      graphics.fillRect(6, 9, 56, 45);
      graphics.fillStyle(0x687454, 1);
      graphics.fillRect(10, 13, 48, 37);
      graphics.fillStyle(0x313b2e, 1);
      graphics.fillRect(30, 13, 8, 37);
      graphics.lineStyle(3, 0x222b22, 1);
      graphics.strokeRect(6, 9, 56, 45);
      graphics.lineStyle(2, 0xb7a36d, 0.8);
      graphics.strokeRect(13, 17, 42, 29);
    }, 68, 64);

    this.createPropTexture('sandbags', (graphics) => {
      graphics.fillStyle(0x080b09, 0.5);
      graphics.fillEllipse(52, 42, 100, 16);
      graphics.fillStyle(0x77745a, 1);
      graphics.fillRoundedRect(5, 8, 39, 19, 8);
      graphics.fillRoundedRect(42, 8, 39, 19, 8);
      graphics.fillRoundedRect(23, 24, 39, 18, 8);
      graphics.lineStyle(2, 0x34392d, 1);
      graphics.strokeRoundedRect(5, 8, 39, 19, 8);
      graphics.strokeRoundedRect(42, 8, 39, 19, 8);
      graphics.strokeRoundedRect(23, 24, 39, 18, 8);
    }, 90, 48);

    this.createPropTexture('antenna', (graphics) => {
      graphics.fillStyle(0x080b09, 0.5);
      graphics.fillEllipse(30, 76, 54, 14);
      graphics.fillStyle(0x343e38, 1);
      graphics.fillRect(26, 20, 8, 52);
      graphics.fillRect(9, 27, 42, 5);
      graphics.fillRect(17, 42, 26, 4);
      graphics.lineStyle(3, 0x87938a, 0.8);
      graphics.strokeCircle(30, 15, 8);
      graphics.fillStyle(0xa34a43, 1);
      graphics.fillCircle(30, 15, 4);
    }, 60, 82);

    this.createPropTexture('warning-light', (graphics) => {
      graphics.fillStyle(0x090b09, 0.5);
      graphics.fillEllipse(15, 26, 28, 8);
      graphics.fillStyle(0x303a33, 1);
      graphics.fillRoundedRect(4, 9, 22, 15, 4);
      graphics.fillStyle(0xb94b42, 1);
      graphics.fillCircle(15, 11, 6);
      graphics.lineStyle(2, 0xe27b63, 0.45);
      graphics.strokeCircle(15, 11, 10);
    }, 32, 30);
  }

  private createPropTexture(
    key: string,
    draw: (graphics: Phaser.GameObjects.Graphics) => void,
    width: number,
    height: number,
  ): void {
    const graphics = this.make.graphics({ x: 0, y: 0 });
    draw(graphics);
    graphics.generateTexture(key, width, height);
    graphics.destroy();
  }
}
