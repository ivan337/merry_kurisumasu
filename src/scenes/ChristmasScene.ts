import Phaser from 'phaser';

// Только ASCII-символы с клавиатуры (eng раскладка)
// Ёлка строится посимвольно на невидимой сетке

const TREE_MAP: string[] = [
  '*',
  '*#*',
  '*%&*%',
  '*&*#*%&',
  '*%*&*#*%&',
  '*#*%*&*#*%&',
  '*&*#*%*&*#*%&',
  '*%*&*#*%*&*#*%&',
  '*#*%*&*#*%*&*#*%&',
  '*%*&*#*%*&*#*%*&*#*',
  '*&*#*%*&*#*%*&*#*%&',
  '*#*%*&*#*%*&*#*%*&*#*',
  '*%*&*#*%*&*#*%*&*#*%&',
  '*&*#*%*&*#*%*&*#*%*&*#*',
  '*#*%*&*#*%*&*#*%*&*#*%&',
  '*%*&*#*%*&*#*%*&*#*%*&*#*',
  '*&*#*%*&*#*%*&*#*%*&*#*%&',
  '              HHH              ',
  '              HHH              ',
  '              HHH              ',
];

// Символы-огоньки (только keyboard ASCII)
const ORNAMENT_CHARS = ['@', '&', '%', '~', '+', 'o', 'O', '#', '*', 'x', 'v', 'V', 'w', 'W', 'X'];
const ORNAMENT_COLORS = [
  '#ff4444', '#44ff44', '#4444ff', '#ffff44',
  '#ff44ff', '#44ffff', '#ff8800', '#ff69b4',
  '#ffd700', '#00ff88',
];

// Сетка: очень маленькая, символы плотно друг к другу
const CELL_W = 10; // ширина ячейки в пикселях
const CELL_H = 14; // высота ячейки в пикселях

interface Ornament {
  text: Phaser.GameObjects.Text;
  baseColor: string;
}

export class ChristmasScene extends Phaser.Scene {
  private ornaments: Ornament[] = [];

  constructor() {
    super({ key: 'ChristmasScene' });
  }

  create() {
    const { width, height } = this.scale;

    // Находим максимальную длину строки
    const maxLen = Math.max(...TREE_MAP.map(line => line.length));
    
    // Масштабируем сетку под экран
    const treeW = maxLen * CELL_W;
    const treeH = TREE_MAP.length * CELL_H;
    const scale = Math.min((width * 0.85) / treeW, (height * 0.8) / treeH, 2);

    const offsetX = (width - treeW * scale) / 2;
    const offsetY = (height - treeH * scale) / 2;

    // Рендерим дерево по сетке
    this.renderGridTree(offsetX, offsetY, scale, maxLen);

    // Размещаем огоньки по сетке
    this.placeOrnaments(offsetX, offsetY, scale, maxLen);
  }

  private renderGridTree(offsetX: number, offsetY: number, scale: number, maxLen: number) {
    const fontSize = Math.round(CELL_H * scale * 0.85);

    for (let row = 0; row < TREE_MAP.length; row++) {
      const line = TREE_MAP[row];
      // Центрируем строку
      const lineOffset = (maxLen - line.length) / 2;

      for (let col = 0; col < line.length; col++) {
        const ch = line[col];
        if (ch === ' ') continue; // пустые ячейки сетки не рендерим

        const x = offsetX + (lineOffset + col) * CELL_W * scale;
        const y = offsetY + row * CELL_H * scale;

        let color = '#228822'; // иголки

        if (ch === '*') {
          color = '#228822';
        } else if (ch === '#' || ch === '%' || ch === '&' || ch === '@' || ch === '~' || ch === '+' || ch === 'o' || ch === 'O') {
          // Огоньки — обработаются отдельно
          continue;
        } else if (ch === 'H') {
          color = '#8B4513'; // ствол из букв H
        }

        this.add.text(x, y, ch, {
          fontSize: `${fontSize}px`,
          fontFamily: 'Courier New, monospace',
          color,
        });
      }
    }
  }

  private placeOrnaments(offsetX: number, offsetY: number, scale: number, maxLen: number) {
    const fontSize = Math.round(CELL_H * scale * 0.85);

    // Находим все символы-огоньки (не * и не H)
    for (let row = 0; row < TREE_MAP.length; row++) {
      const line = TREE_MAP[row];
      // Центрируем строку
      const lineOffset = (maxLen - line.length) / 2;
      
      for (let col = 0; col < line.length; col++) {
        const ch = line[col];
        if (ch === ' ' || ch === '*' || ch === 'H') continue;

        const color = ORNAMENT_COLORS[Math.floor(Math.random() * ORNAMENT_COLORS.length)];

        const x = offsetX + (lineOffset + col) * CELL_W * scale;
        const y = offsetY + row * CELL_H * scale;

        const text = this.add.text(x, y, ch, {
          fontSize: `${fontSize}px`,
          fontFamily: 'Courier New, monospace',
          color,
        });

        this.ornaments.push({ text, baseColor: color });

        // Мигание
        this.tweens.add({
          targets: text,
          alpha: { from: 1, to: 0.15 },
          duration: 400 + Math.random() * 1200,
          yoyo: true,
          repeat: -1,
          delay: Math.random() * 1000,
          ease: 'Sine.easeInOut',
        });
      }
    }
  }
}
