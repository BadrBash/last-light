import * as Phaser from 'phaser';

import { COLORS, GAME_HEIGHT, GAME_WIDTH } from '../constants';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create(): void {
    this.cameras.main.setBackgroundColor(COLORS.background);

    this.add.text(GAME_WIDTH / 2, 205, 'LAST LIGHT', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '76px',
      fontStyle: 'bold',
      color: COLORS.accent,
      letterSpacing: 8,
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 280, 'THE DARKNESS IS HUNTING.', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '17px',
      color: COLORS.muted,
      letterSpacing: 6,
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 350, 'SURVIVE. ADAPT. KEEP THE LIGHT ALIVE.', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '13px',
      color: '#65756b',
      letterSpacing: 2,
    }).setOrigin(0.5);

    const startButton = this.add.text(GAME_WIDTH / 2, 465, 'START GAME', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#08110c',
      backgroundColor: COLORS.accent,
      padding: { x: 34, y: 18 },
    })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    startButton.on('pointerover', () => {
      startButton.setStyle({ backgroundColor: '#e8fff1' });
    });

    startButton.on('pointerout', () => {
      startButton.setStyle({ backgroundColor: COLORS.accent });
    });

    startButton.on('pointerdown', () => this.startGame());

    this.input.keyboard?.once('keydown-SPACE', () => this.startGame());

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 55, 'A TOP-DOWN SURVIVAL EXPERIENCE', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '11px',
      color: '#526158',
      letterSpacing: 3,
    }).setOrigin(0.5);
  }

  private startGame(): void {
    this.scene.start('PlayScene');
  }
}
