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

export class ChristmasScene extends Phaser.Scene {
  private starText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'ChristmasScene' });
  }

  create() {
    const { width, height } = this.scale;

    // Calculate tree position
    const fontSize = Math.min(Math.floor(width / 30), 22);
    const treeWidth = TREE_ART[0].length * fontSize * 0.6;
    const treeHeight = TREE_ART.length * fontSize * 1.2;
    const startX = (width - treeWidth) / 2;
    const startY = (height - treeHeight) / 2;

    // Render ASCII tree
    this.renderTree(startX, startY, fontSize);

    // Add ornaments
    this.addOrnaments(startX, startY, fontSize);

    // Animate star
    this.animateStar(startX, startY, fontSize);
  }

  private renderTree(startX: number, startY: number, fontSize: number) {
    TREE_ART.forEach((line, rowIndex) => {
      const text = this.add.text(startX, startY + rowIndex * fontSize * 1.2, line, {
        fontSize: `${fontSize}px`,
        fontFamily: 'Courier New, monospace',
        color: '#00aa00',
      });

      // Color the trunk
      if (rowIndex >= 19) {
        text.setColor('#8B4513');
      }
    });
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

        // Blink animation
        this.tweens.add({
          targets: text,
          alpha: { from: 1, to: 0.2 },
          scaleX: { from: 1, to: 0.8 },
          scaleY: { from: 1, to: 0.8 },
          duration: 500 + Math.random() * 1500,
          yoyo: true,
          repeat: -1,
          delay: Math.random() * 1000,
          ease: 'Sine.easeInOut',
        });
      }
    });
  }

  private animateStar(startX: number, startY: number, fontSize: number) {
    const charWidth = fontSize * 0.6;
    const starX = startX + 9 * charWidth;
    const starY = startY;

    this.starText = this.add.text(starX, starY, '★', {
      fontSize: `${fontSize * 1.4}px`,
      fontFamily: 'Courier New, monospace',
      color: '#ffd700',
    });

    // Star pulsing
    this.tweens.add({
      targets: this.starText,
      scaleX: { from: 1, to: 1.3 },
      scaleY: { from: 1, to: 1.3 },
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}
