import Phaser from 'phaser';

const TREE_ART = [
  '         ★         ',
  '         ▲         ',
  '        ▲▲▲        ',
  '       ▲▲▲▲▲       ',
  '      ▲▲▲▲▲▲▲      ',
  '     ▲▲▲▲▲▲▲▲▲     ',
  '    ▲▲▲▲▲▲▲▲▲▲▲    ',
  '   ▲▲▲▲▲▲▲▲▲▲▲▲▲   ',
  '  ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲  ',
  ' ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲ ',
  '        ▲▲▲        ',
  '       ▲▲▲▲▲       ',
  '      ▲▲▲▲▲▲▲      ',
  '     ▲▲▲▲▲▲▲▲▲     ',
  '    ▲▲▲▲▲▲▲▲▲▲▲    ',
  '   ▲▲▲▲▲▲▲▲▲▲▲▲▲   ',
  '  ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲  ',
  ' ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲ ',
  '▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲',
  '        ███        ',
  '        ███        ',
  '       █████       ',
];

const ORNAMENT_CHARS = ['●', '◆', '★', '○', '♦', '✦'];
const ORNAMENT_COLORS = [
  0xff4444, 0x44ff44, 0x4444ff, 0xffff44,
  0xff44ff, 0x44ffff, 0xff8800, 0xff69b4,
  0xffd700, 0x00ff88,
];

interface Ornament {
  text: Phaser.GameObjects.Text;
  baseColor: number;
  blinkSpeed: number;
  phase: number;
}

export class ChristmasScene extends Phaser.Scene {
  private ornaments: Ornament[] = [];
  private starText!: Phaser.GameObjects.Text;
  private treeTexts: Phaser.GameObjects.Text[] = [];
  private snowEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private timeElapsed: number = 0;
  private lightDots: Phaser.GameObjects.Graphics[] = [];

  constructor() {
    super({ key: 'ChristmasScene' });
  }

  create() {
    const { width, height } = this.scale;

    // Background gradient
    this.createBackground(width, height);

    // Stars in background
    this.createBackgroundStars(width, height);

    // Calculate tree position
    const fontSize = Math.min(Math.floor(width / 30), 22);
    const treeWidth = TREE_ART[0].length * fontSize * 0.6;
    const treeHeight = TREE_ART.length * fontSize * 1.2;
    const startX = (width - treeWidth) / 2;
    const startY = (height - treeHeight) / 2 - 20;

    // Render ASCII tree
    this.renderTree(startX, startY, fontSize);

    // Add ornaments
    this.addOrnaments(startX, startY, fontSize);

    // Animate star
    this.animateStar();

    // Create snow particles
    this.createSnow(width, height);

    // Title text
    const title = this.add.text(width / 2, startY - 60, '✨ С Новым Годом! ✨', {
      fontSize: `${Math.max(fontSize * 1.8, 24)}px`,
      fontFamily: 'Courier New, monospace',
      color: '#ffd700',
      stroke: '#ff8800',
      strokeThickness: 1,
    }).setOrigin(0.5);

    // Title glow tween
    this.tweens.add({
      targets: title,
      alpha: { from: 1, to: 0.7 },
      scaleX: { from: 1, to: 1.02 },
      scaleY: { from: 1, to: 1.02 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Bottom message
    const message = this.add.text(width / 2, startY + treeHeight + 40, '🎄 Пусть новый год принесёт радость и счастье! 🎄', {
      fontSize: `${Math.max(fontSize * 0.9, 14)}px`,
      fontFamily: 'Courier New, monospace',
      color: '#88ccff',
    }).setOrigin(0.5);

    this.tweens.add({
      targets: message,
      alpha: { from: 1, to: 0.6 },
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Bottom decorative lights
    this.createBottomLights(width, height);
  }

  private createBackground(width: number, height: number) {
    const graphics = this.add.graphics();
    
    // Radial gradient background
    for (let i = 0; i < 20; i++) {
      const alpha = 0.02 + (i / 20) * 0.03;
      const radius = (width * 0.8) * (1 - i / 20);
      graphics.fillStyle(0x0a1628, alpha);
      graphics.fillCircle(width / 2, height / 2, radius);
    }

    // Dark overlay
    graphics.fillStyle(0x000510, 0.7);
    graphics.fillRect(0, 0, width, height);

    // Ground snow gradient
    const groundGraphics = this.add.graphics();
    for (let i = 0; i < 10; i++) {
      const alpha = (i / 10) * 0.15;
      groundGraphics.fillStyle(0xffffff, alpha);
      groundGraphics.fillRect(0, height - 40 + i * 4, width, 4);
    }
  }

  private createBackgroundStars(width: number, height: number) {
    for (let i = 0; i < 50; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height * 0.6;
      const size = Math.random() * 2 + 1;
      
      const star = this.add.circle(x, y, size, 0xffffff, Math.random() * 0.5 + 0.3);
      
      this.tweens.add({
        targets: star,
        alpha: { from: star.alpha, to: 0.1 },
        duration: 1000 + Math.random() * 2000,
        yoyo: true,
        repeat: -1,
        delay: Math.random() * 2000,
      });
    }
  }

  private renderTree(startX: number, startY: number, fontSize: number) {
    TREE_ART.forEach((line, rowIndex) => {
      const text = this.add.text(startX, startY + rowIndex * fontSize * 1.2, line, {
        fontSize: `${fontSize}px`,
        fontFamily: 'Courier New, monospace',
        color: '#00aa00',
      });

      // Store reference for coloring
      this.treeTexts.push(text);

      // Subtle green wave animation
      this.tweens.add({
        targets: text,
        alpha: { from: 1, to: 0.85 },
        duration: 2000 + rowIndex * 100,
        yoyo: true,
        repeat: -1,
        delay: rowIndex * 100,
        ease: 'Sine.easeInOut',
      });
    });

    // Color the trunk separately
    for (let i = 19; i < TREE_ART.length; i++) {
      if (this.treeTexts[i]) {
        this.treeTexts[i].setColor('#8B4513');
      }
    }
  }

  private addOrnaments(startX: number, startY: number, fontSize: number) {
    const treeAreaRows = [3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18];

    treeAreaRows.forEach((row) => {
      const line = TREE_ART[row];
      const startIdx = line.indexOf('▲');
      const endIdx = line.lastIndexOf('▲');
      if (startIdx === -1) return;

      const width = endIdx - startIdx;
      const numOrnaments = Math.floor(width / 4) + 1;
      const charWidth = fontSize * 0.6;

      for (let i = 0; i < numOrnaments; i++) {
        const col = startIdx + Math.floor(Math.random() * width);
        const color = ORNAMENT_COLORS[Math.floor(Math.random() * ORNAMENT_COLORS.length)];
        const char = ORNAMENT_CHARS[Math.floor(Math.random() * ORNAMENT_CHARS.length)];

        const x = startX + col * charWidth;
        const y = startY + row * fontSize * 1.2;

        const text = this.add.text(x, y, char, {
          fontSize: `${fontSize}px`,
          fontFamily: 'Courier New, monospace',
          color: `#${color.toString(16).padStart(6, '0')}`,
        });

        const ornament: Ornament = {
          text,
          baseColor: color,
          blinkSpeed: 0.5 + Math.random() * 2,
          phase: Math.random() * Math.PI * 2,
        };

        this.ornaments.push(ornament);

        // Blink tween
        this.tweens.add({
          targets: text,
          alpha: { from: 1, to: 0.2 },
          scaleX: { from: 1, to: 0.8 },
          scaleY: { from: 1, to: 0.8 },
          duration: (1000 / ornament.blinkSpeed),
          yoyo: true,
          repeat: -1,
          delay: ornament.phase * 500,
          ease: 'Sine.easeInOut',
        });
      }
    });
  }

  private animateStar() {
    const { width } = this.scale;
    const fontSize = Math.min(Math.floor(width / 30), 22);
    const treeWidth = TREE_ART[0].length * fontSize * 0.6;
    const startX = (width - treeWidth) / 2;
    const treeHeight = TREE_ART.length * fontSize * 1.2;
    const startY = (this.scale.height - treeHeight) / 2 - 20;

    // Remove the original star character and replace with animated one
    const starX = startX + 9 * fontSize * 0.6;
    const starY = startY;

    this.starText = this.add.text(starX, starY, '★', {
      fontSize: `${fontSize * 1.4}px`,
      fontFamily: 'Courier New, monospace',
      color: '#ffd700',
    });

    // Star pulsing glow
    this.tweens.add({
      targets: this.starText,
      scaleX: { from: 1, to: 1.3 },
      scaleY: { from: 1, to: 1.3 },
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Star color cycling
    this.tweens.add({
      targets: this.starText,
      alpha: { from: 1, to: 0.6 },
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Add glow effect with multiple stars
    for (let i = 0; i < 4; i++) {
      const glow = this.add.text(starX, starY, '★', {
        fontSize: `${fontSize * (1.6 + i * 0.3)}px`,
        fontFamily: 'Courier New, monospace',
        color: '#ffd700',
      }).setAlpha(0.15 - i * 0.03);

      this.tweens.add({
        targets: glow,
        scaleX: { from: 1, to: 1.5 },
        scaleY: { from: 1, to: 1.5 },
        alpha: { from: 0.15 - i * 0.03, to: 0 },
        duration: 1200,
        yoyo: true,
        repeat: -1,
        delay: i * 200,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private createSnow(width: number, height: number) {
    // Create a snowflake texture
    const snowGraphics = this.add.graphics();
    snowGraphics.fillStyle(0xffffff, 1);
    snowGraphics.fillCircle(4, 4, 3);
    snowGraphics.generateTexture('snowflake', 8, 8);
    snowGraphics.destroy();

    // Particle emitter for snow
    this.snowEmitter = this.add.particles(0, 0, 'snowflake', {
      x: { min: 0, max: width },
      y: -10,
      lifespan: { min: 4000, max: 8000 },
      speedY: { min: 30, max: 80 },
      speedX: { min: -10, max: 10 },
      scale: { start: 0.6, end: 0.1 },
      alpha: { start: 0.8, end: 0 },
      frequency: 80,
      gravityY: 10,
      blendMode: 'ADD',
    });

    // Wind effect
    this.tweens.add({
      targets: this.snowEmitter,
      'speedX.min': -30,
      'speedX.max': 30,
      duration: 3000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createBottomLights(width: number, height: number) {
    const numLights = 10;
    const spacing = width / (numLights + 1);
    const y = height - 50;

    for (let i = 0; i < numLights; i++) {
      const x = spacing * (i + 1);
      const color = ORNAMENT_COLORS[i % ORNAMENT_COLORS.length];

      const graphics = this.add.graphics();
      graphics.fillStyle(color, 1);
      graphics.fillCircle(x, y, 5);
      
      // Glow
      graphics.fillStyle(color, 0.3);
      graphics.fillCircle(x, y, 10);

      this.lightDots.push(graphics);

      // Blink animation
      this.tweens.add({
        targets: graphics,
        alpha: { from: 1, to: 0.3 },
        scaleX: { from: 1, to: 0.7 },
        scaleY: { from: 1, to: 0.7 },
        duration: 500 + i * 100,
        yoyo: true,
        repeat: -1,
        delay: i * 150,
        ease: 'Sine.easeInOut',
      });
    }
  }

  update(_time: number, delta: number) {
    this.timeElapsed += delta;

    // Subtle star rotation
    if (this.starText) {
      this.starText.angle = Math.sin(this.timeElapsed * 0.001) * 5;
    }
  }
}
