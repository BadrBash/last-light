import * as Phaser from 'phaser';

import {
  COLORS,
  GAME_HEIGHT,
  GAME_WIDTH,
  PLAYER_SPEED,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../constants';

type Bullet = {
  sprite: Phaser.Physics.Arcade.Image;
  life: number;
};

const WAVE_SIZES = [5, 8, 11];
const MAGAZINE_SIZE = 48;
const BULLET_SPEED = 900;
const RELOAD_TIME = 1600;

export class PlayScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Image;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private movementKeys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };
  private reloadKey!: Phaser.Input.Keyboard.Key;

  private zombies: Phaser.Physics.Arcade.Image[] = [];
  private bullets: Bullet[] = [];
  private health = 100;
  private ammo = MAGAZINE_SIZE;
  private wave = 0;
  private pendingSpawns = 0;
  private lastShotAt = 0;
  private lastDamageAt = 0;
  private isReloading = false;
  private isScoped = false;
  private intermission = false;
  private bossSpawned = false;
  private gameEnded = false;

  private healthText!: Phaser.GameObjects.Text;
  private ammoText!: Phaser.GameObjects.Text;
  private waveText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;
  private messageText!: Phaser.GameObjects.Text;

  constructor() {
    super('PlayScene');
  }

  create(): void {
    this.resetRun();
    this.createWorld();
    this.createPlayer();
    this.configureCamera();
    this.configureInput();
    this.createHud();

    this.input.mouse?.disableContextMenu();
    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointerup', this.handlePointerUp, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.off('pointerdown', this.handlePointerDown, this);
      this.input.off('pointerup', this.handlePointerUp, this);
    });

    this.time.delayedCall(900, () => this.startNextWave());
  }

  update(_time: number, delta: number): void {
    if (this.gameEnded) return;

    this.updateMovement();
    this.updateAim();
    this.updateZombies();
    this.updateBullets(delta);
    this.checkZombieContact();
    this.checkWaveProgress();
    this.refreshHud();
  }

  private resetRun(): void {
    this.zombies = [];
    this.bullets = [];
    this.health = 100;
    this.ammo = MAGAZINE_SIZE;
    this.wave = 0;
    this.pendingSpawns = 0;
    this.lastShotAt = 0;
    this.lastDamageAt = 0;
    this.isReloading = false;
    this.isScoped = false;
    this.intermission = false;
    this.bossSpawned = false;
    this.gameEnded = false;
  }

  private createWorld(): void {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.add.tileSprite(0, 0, WORLD_WIDTH, WORLD_HEIGHT, 'ground')
      .setOrigin(0)
      .setDepth(-10);

    // Roof edge, safety paint and weathered rooftop markings.
    const markings = this.add.graphics();
    markings.lineStyle(18, 0x101813, 0.95);
    markings.strokeRect(24, 24, WORLD_WIDTH - 48, WORLD_HEIGHT - 48);
    markings.lineStyle(4, 0x9b8c5d, 0.48);
    markings.strokeRect(48, 48, WORLD_WIDTH - 96, WORLD_HEIGHT - 96);
    markings.lineStyle(3, 0x9b8c5d, 0.35);
    markings.lineBetween(240, 260, 600, 260);
    markings.lineBetween(1800, 320, 2160, 320);
    markings.lineBetween(300, 1510, 650, 1510);
    markings.lineBetween(1740, 1460, 2100, 1460);

    // A faded landing-zone marking, partially worn away by years of neglect.
    markings.lineStyle(5, 0x9c9b78, 0.28);
    markings.strokeCircle(420, 430, 112);
    markings.lineBetween(420, 360, 420, 500);
    markings.lineBetween(350, 430, 490, 430);
    markings.lineStyle(2, 0x9c9b78, 0.2);
    markings.strokeRect(332, 342, 176, 176);
    markings.setDepth(-6);

    // Rooftop clutter: vents, supply crates, sandbags and a damaged antenna.
    this.addProp('roof-vent', 690, 350, -0.08);
    this.addProp('roof-vent', 1780, 430, 0.12);
    this.addProp('roof-vent', 1840, 1320, -0.16);
    this.addProp('supply-crate', 930, 510, 0.04);
    this.addProp('supply-crate', 1450, 1240, -0.08);
    this.addProp('supply-crate', 360, 1260, 0.12);
    this.addProp('sandbags', 1040, 360, 0.04);
    this.addProp('sandbags', 1540, 880, Math.PI / 2);
    this.addProp('sandbags', 760, 1430, -0.06);
    this.addProp('antenna', 2020, 920, 0);
    this.addProp('warning-light', 560, 780, 0);
    this.addProp('warning-light', 1640, 560, 0);
    this.addProp('warning-light', 1280, 1540, 0);
    this.addProp('roof-vent', 1120, 1080, 0.2);
    this.addProp('supply-crate', 1940, 650, 0.1);
    this.addProp('sandbags', 420, 760, -0.12);
    this.addProp('antenna', 980, 1380, 0.18);

    // Cracked concrete, dark stains and debris around the exposed roof.
    const wear = this.add.graphics();
    wear.fillStyle(0x090f0b, 0.38);
    wear.fillEllipse(820, 920, 180, 34);
    wear.fillEllipse(1680, 1110, 220, 28);
    wear.fillEllipse(480, 1080, 130, 24);
    wear.lineStyle(3, 0x0b120d, 0.8);
    wear.lineBetween(580, 600, 612, 632);
    wear.lineBetween(612, 632, 598, 670);
    wear.lineBetween(598, 670, 636, 704);
    wear.lineBetween(1380, 300, 1410, 328);
    wear.lineBetween(1410, 328, 1396, 362);
    wear.lineBetween(1100, 1460, 1130, 1490);
    wear.setDepth(-3);

    const boundary = this.add.graphics();
    boundary.lineStyle(8, 0x52675a, 0.85);
    boundary.strokeRect(4, 4, WORLD_WIDTH - 8, WORLD_HEIGHT - 8);
    boundary.setDepth(-1);
  }

  private addProp(
    texture: string,
    x: number,
    y: number,
    rotation = 0,
  ): void {
    this.add.image(x, y, texture)
      .setScale(texture === 'warning-light' ? 1.45 : 1.28)
      .setRotation(rotation)
      .setDepth(-2);
  }

  private createPlayer(): void {
    this.player = this.physics.add.image(
      WORLD_WIDTH / 2,
      WORLD_HEIGHT / 2,
      'player',
    );

    this.player.setScale(1.28);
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
    if (!keyboard) throw new Error('Keyboard input is unavailable.');

    this.cursors = keyboard.createCursorKeys();
    this.movementKeys = keyboard.addKeys('W,A,S,D') as typeof this.movementKeys;
    this.reloadKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
    this.reloadKey.on('down', () => this.reload());
  }

  private updateMovement(): void {
    const direction = new Phaser.Math.Vector2(0, 0);

    if (this.cursors.left.isDown || this.movementKeys.A.isDown) direction.x -= 1;
    if (this.cursors.right.isDown || this.movementKeys.D.isDown) direction.x += 1;
    if (this.cursors.up.isDown || this.movementKeys.W.isDown) direction.y -= 1;
    if (this.cursors.down.isDown || this.movementKeys.S.isDown) direction.y += 1;

    direction.normalize();
    const movementSpeed = this.isScoped ? PLAYER_SPEED * 0.72 : PLAYER_SPEED;
    this.player.setVelocity(direction.x * movementSpeed, direction.y * movementSpeed);
  }

  private updateAim(): void {
    const pointer = this.input.activePointer;
    const target = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    const angle = Phaser.Math.Angle.Between(
      this.player.x,
      this.player.y,
      target.x,
      target.y,
    );

    this.player.setRotation(angle + Math.PI / 2);
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.gameEnded) return;

    if (pointer.button === 2) {
      this.setScoped(true);
      return;
    }

    if (pointer.button === 0) this.fireSniperRound();
  }

  private handlePointerUp(pointer: Phaser.Input.Pointer): void {
    if (pointer.button === 2) this.setScoped(false);
  }

  private setScoped(scoped: boolean): void {
    if (this.isScoped === scoped || this.gameEnded) return;

    this.isScoped = scoped;
    this.cameras.main.zoomTo(scoped ? 1.45 : 1, 120);
    this.refreshHud();
  }

  private fireSniperRound(): void {
    const now = this.time.now;
    if (this.isReloading || now - this.lastShotAt < 650) return;

    if (this.ammo <= 0) {
      this.reload();
      return;
    }

    this.lastShotAt = now;
    this.ammo -= 1;

    const pointer = this.input.activePointer;
    const target = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    const angle = Phaser.Math.Angle.Between(
      this.player.x,
      this.player.y,
      target.x,
      target.y,
    );
    const muzzleX = this.player.x + Math.cos(angle) * 27;
    const muzzleY = this.player.y + Math.sin(angle) * 27;
    const sprite = this.physics.add.image(muzzleX, muzzleY, 'sniper-round');

    sprite.setDepth(12);
    sprite.setVelocity(
      Math.cos(angle) * BULLET_SPEED,
      Math.sin(angle) * BULLET_SPEED,
    );

    this.bullets.push({ sprite, life: 1100 });
  }

  private reload(): void {
    if (this.isReloading || this.ammo === MAGAZINE_SIZE || this.gameEnded) return;

    this.isReloading = true;
    this.statusText?.setText('RELOADING...');
    this.time.delayedCall(RELOAD_TIME, () => {
      if (this.gameEnded) return;
      this.ammo = MAGAZINE_SIZE;
      this.isReloading = false;
      this.refreshHud();
    });
  }

  private startNextWave(): void {
    if (this.gameEnded || this.wave >= WAVE_SIZES.length) return;

    this.wave += 1;
    this.pendingSpawns = WAVE_SIZES[this.wave - 1];
    this.intermission = false;
    this.messageText.setText(`WAVE ${this.wave}  —  INCOMING`);
    this.messageText.setAlpha(1);

    for (let i = 0; i < WAVE_SIZES[this.wave - 1]; i += 1) {
      this.time.delayedCall(i * 620, () => {
        if (this.gameEnded) return;
        this.spawnZombie();
        this.pendingSpawns -= 1;
      });
    }

    this.time.delayedCall(1800, () => this.messageText.setAlpha(0));
  }

  private spawnZombie(): void {
    const position = this.getSpawnPosition();
    const zombie = this.physics.add.image(position.x, position.y, 'zombie');

    zombie.setScale(1.28);
    zombie.setCircle(15, 7, 7);
    zombie.setDepth(8);
    zombie.setData('health', 1);
    zombie.setData('speed', 62 + this.wave * 3);
    zombie.setData('boss', false);
    this.zombies.push(zombie);
  }

  private spawnSapa(): void {
    const position = this.getSpawnPosition();
    const boss = this.physics.add.image(position.x, position.y, 'zombie');

    boss.setScale(2.15);
    boss.setTint(0xb66c83);
    boss.setCircle(18, 4, 4);
    boss.setDepth(9);
    boss.setData('health', 10);
    boss.setData('speed', 82);
    boss.setData('boss', true);
    this.zombies.push(boss);

    this.bossSpawned = true;
    this.messageText.setText('SAPA HAS FOUND YOU');
    this.messageText.setAlpha(1);
    this.time.delayedCall(2400, () => this.messageText.setAlpha(0));
  }

  private getSpawnPosition(): Phaser.Math.Vector2 {
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const distance = Phaser.Math.Between(520, 760);
    const x = Phaser.Math.Clamp(
      this.player.x + Math.cos(angle) * distance,
      50,
      WORLD_WIDTH - 50,
    );
    const y = Phaser.Math.Clamp(
      this.player.y + Math.sin(angle) * distance,
      50,
      WORLD_HEIGHT - 50,
    );

    return new Phaser.Math.Vector2(x, y);
  }

  private updateZombies(): void {
    for (const zombie of this.zombies) {
      if (!zombie.active) continue;

      const angle = Phaser.Math.Angle.Between(
        zombie.x,
        zombie.y,
        this.player.x,
        this.player.y,
      );
      const speed = zombie.getData('speed') as number;
      zombie.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
      zombie.setRotation(angle + Math.PI / 2);
    }
  }

  private updateBullets(delta: number): void {
    for (let bulletIndex = this.bullets.length - 1; bulletIndex >= 0; bulletIndex -= 1) {
      const bullet = this.bullets[bulletIndex];
      bullet.life -= delta;

      if (bullet.life <= 0 || !bullet.sprite.active) {
        bullet.sprite.destroy();
        this.bullets.splice(bulletIndex, 1);
        continue;
      }

      let hit = false;
      for (let zombieIndex = this.zombies.length - 1; zombieIndex >= 0; zombieIndex -= 1) {
        const zombie = this.zombies[zombieIndex];
        if (!zombie.active) continue;

        const hitRadius = zombie.getData('boss') ? 34 : 23;
        if (Phaser.Math.Distance.Between(
          bullet.sprite.x,
          bullet.sprite.y,
          zombie.x,
          zombie.y,
        ) > hitRadius) continue;

        const remainingHealth = (zombie.getData('health') as number) - 1;
        zombie.setData('health', remainingHealth);
        bullet.sprite.destroy();
        this.bullets.splice(bulletIndex, 1);
        hit = true;

        if (remainingHealth <= 0) {
          const wasBoss = zombie.getData('boss') as boolean;
          zombie.destroy();
          this.zombies.splice(zombieIndex, 1);
          if (wasBoss) this.endRun(true);
        } else if (zombie.getData('boss')) {
          zombie.setTint(0xe4a0a9);
          this.time.delayedCall(90, () => {
            if (zombie.active) zombie.setTint(0xb66c83);
          });
        }
        break;
      }

      if (hit) continue;
    }
  }

  private checkZombieContact(): void {
    const now = this.time.now;
    if (now - this.lastDamageAt < 700) return;

    for (const zombie of this.zombies) {
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        zombie.x,
        zombie.y,
      );

      if (distance > (zombie.getData('boss') ? 48 : 34)) continue;

      this.health = Math.max(0, this.health - (zombie.getData('boss') ? 18 : 10));
      this.lastDamageAt = now;
      this.cameras.main.shake(100, 0.003);
      if (this.health <= 0) this.endRun(false);
      break;
    }
  }

  private checkWaveProgress(): void {
    if (this.pendingSpawns > 0 || this.zombies.length > 0 || this.intermission) return;

    if (this.wave > 0 && this.wave < WAVE_SIZES.length) {
      this.intermission = true;
      this.messageText.setText('AREA CLEAR');
      this.messageText.setAlpha(1);
      this.time.delayedCall(1900, () => this.startNextWave());
      return;
    }

    if (this.wave === WAVE_SIZES.length && !this.bossSpawned) {
      this.intermission = true;
      this.time.delayedCall(1600, () => {
        if (!this.gameEnded) this.spawnSapa();
      });
    }
  }

  private createHud(): void {
    this.add.text(24, 20, 'LAST LIGHT  /  THE WATCHTOWER', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: COLORS.accent,
      letterSpacing: 1,
    }).setScrollFactor(0).setDepth(100);

    this.healthText = this.add.text(24, 55, '', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '14px',
      color: '#e8eee9',
    }).setScrollFactor(0).setDepth(100);

    this.ammoText = this.add.text(24, 80, '', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '14px',
      color: '#e8dba8',
    }).setScrollFactor(0).setDepth(100);

    this.waveText = this.add.text(GAME_WIDTH - 24, 22, '', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#e8eee9',
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(100);

    this.statusText = this.add.text(GAME_WIDTH - 24, 49, 'SNIPER RIFLE  ·  SINGLE SHOT', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '11px',
      color: '#9aa99f',
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(100);

    this.messageText = this.add.text(GAME_WIDTH / 2, 112, '', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#e8dba8',
      letterSpacing: 3,
      align: 'center',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(110).setAlpha(0);

    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 24, GAME_WIDTH, 48, 0x080d0a, 0.78)
      .setScrollFactor(0)
      .setDepth(99);
    this.add.text(24, GAME_HEIGHT - 25, 'WASD / ARROWS  MOVE     MOUSE  AIM     RIGHT CLICK  SCOPE     LEFT CLICK  FIRE     R  RELOAD', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '13px',
      color: '#c0c9c1',
      letterSpacing: 0.7,
    }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(100);

    this.refreshHud();
  }

  private refreshHud(): void {
    if (!this.healthText) return;
    this.healthText.setText(`HEALTH  ${this.health}%`);
    this.ammoText.setText(`SNIPER AMMO  ${this.isReloading ? 'RELOADING' : `${this.ammo} / ${MAGAZINE_SIZE}`}`);
    this.waveText.setText(this.bossSpawned ? 'BOSS: SAPA' : `WAVE ${Math.max(this.wave, 1)} / 3`);
    this.statusText.setText(`SNIPER RIFLE  ·  ${this.isScoped ? 'SCOPED' : 'HIP FIRE'}`);
  }

  private endRun(victory: boolean): void {
    if (this.gameEnded) return;
    this.gameEnded = true;
    this.player.setVelocity(0, 0);

    const title = victory ? 'YOU SURVIVED' : 'THE DARKNESS TAKES YOU';
    const subtitle = victory
      ? 'SAPA has retreated. For now.'
      : 'The watchtower has fallen.';
    const overlay = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x030605,
      0.82,
    ).setScrollFactor(0).setDepth(200);

    overlay.setInteractive();
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 52, title, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '34px',
      fontStyle: 'bold',
      color: victory ? '#b5f5d5' : '#d98b8b',
      letterSpacing: 2,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(201);

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 2, subtitle, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '15px',
      color: '#c1cbc4',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(201);

    const restart = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 58, 'PLAY AGAIN  ·  PRESS ENTER', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#e8dba8',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(201);

    restart.setInteractive({ useHandCursor: true });
    restart.on('pointerdown', () => this.scene.restart());

    this.input.keyboard?.once('keydown-ENTER', () => this.scene.restart());
  }
}
