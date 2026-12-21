import Phaser from 'phaser';

// Только ASCII-символы с клавиатуры (eng раскладка)
// Ёлка строится посимвольно на невидимой сетке

const TREE_MAP: string[] = [
  '          *          ',
  '         /|\\         ',
  '        / * \\        ',
  '       / * * \\       ',
  '      / * * * \\      ',
  '     / * * * * \\     ',
  '    / * * * * * \\    ',
  '   / * * * * * * \\   ',
  '  / * * * * * * * \\  ',
  ' / * * * * * * * * \\ ',
  '/___________________\\',
  '        / * \\        ',
  '       / * * \\       ',
  '      / * * * \\      ',
  '     / * * * * \\     ',
  '    / * * * * * \\    ',
  '   / * * * * * * \\   ',
  '  / * * * * * * * \\  ',
  ' / * * * * * * * * \\ ',
  '/___________________\\',
  '         HHH         ',
  '         HHH         ',
  '        HHHHH        ',
];

// Символы-огоньки (только keyboard ASCII)
const ORNAMENT_CHARS = ['@', '&', '%', '~', '+', 'o', 'O', '#'];
const ORNAMENT_COLORS = [
  '#ff4444', '#44ff44', '#4444ff', '#ffff44',
  '#ff44ff', '#44ffff', '#ff8800', '#ff69b4',
  '#ffd700', '#00ff88',
];

// Сетка: невидимая, но каждый символ привязан к ячейке
const CELL_W = 16; // ширина ячейки в пикселях
const CELL_H = 22; // высота ячейки в пикселях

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

    // Масштабируем сетку под экран
    const treeW = TREE_MAP[0].length * CELL_W;
    const treeH = TREE_MAP.length * CELL_H;
    const scale = Math.min((width * 0.85) / treeW, (height * 0.8) / treeH, 2);

    const offsetX = (width - treeW * scale) / 2;
    const offsetY = (height - treeH * scale) / 2;

    // Рендерим дерево по сетке
    this.renderGridTree(offsetX, offsetY, scale);

    // Размещаем огоньки по сетке
    this.placeOrnaments(offsetX, offsetY, scale);
  }

  private renderGridTree(offsetX: number, offsetY: number, scale: number) {
    const fontSize = Math.round(CELL_H * scale * 0.85);

    for (let row = 0; row < TREE_MAP.length; row++) {
      const line = TREE_MAP[row];

      for (let col = 0; col < line.length; col++) {
        const ch = line[col];
        if (ch === ' ') continue; // пустые ячейки сетки не рендерим

        const x = offsetX + col * CELL_W * scale;
        const y = offsetY + row * CELL_H * scale;

        let color = '#33aa33'; // иголки

        if (ch === '*') {
          // Случайно решаем — это иголка или потом заменится на огонёк
          color = '#228822';
        } else if (ch === '/') {
          color = '#33aa33';
        } else if (ch === '\\') {
          color = '#33aa33';
        } else if (ch === '_') {
          color = '#33aa33';
        } else if (ch === 'H') {
          color = '#8B4513'; // ствол из букв H
        } else if (ch === '@' || ch === '&' || ch === '%' || ch === '~' || ch === '+' || ch === 'o' || ch === 'O' || ch === '#') {
          // Огоньки — обработаются отдельно
          continue;
        }

        this.add.text(x, y, ch, {
          fontSize: `${fontSize}px`,
          fontFamily: 'Courier New, monospace',
          color,
        });
      }
    }
  }

  private placeOrnaments(offsetX: number, offsetY: number, scale: number) {
    const fontSize = Math.round(CELL_H * scale * 0.85);

    // Определяем какие ячейки со '*' можно заменить на огоньки
    const candidates: { row: number; col: number }[] = [];

    for (let row = 0; row < TREE_MAP.length; row++) {
      const line = TREE_MAP[row];
      for (let col = 0; col < line.length; col++) {
        if (line[col] === '*') {
          candidates.push({ row, col });
        }
      }
    }

    // Выбираем ~30% звёздочек как огоньки
    const shuffled = Phaser.Utils.Array.Shuffle(candidates.slice());
    const numOrnaments = Math.floor(shuffled.length * 0.3);

    for (let i = 0; i < numOrnaments; i++) {
      const { row, col } = shuffled[i];
      const char = ORNAMENT_CHARS[Math.floor(Math.random() * ORNAMENT_CHARS.length)];
      const color = ORNAMENT_COLORS[Math.floor(Math.random() * ORNAMENT_COLORS.length)];

      const x = offsetX + col * CELL_W * scale;
      const y = offsetY + row * CELL_H * scale;

      const text = this.add.text(x, y, char, {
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
