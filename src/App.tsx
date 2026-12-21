import { useState, useEffect, useCallback } from 'react';

const TREE_ROWS = [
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
const COLORS = [
  '#ff4444', '#44ff44', '#4444ff', '#ffff44',
  '#ff44ff', '#44ffff', '#ff8800', '#ff69b4',
  '#ffd700', '#00ff88',
];

interface Snowflake {
  id: number;
  x: number;
  y: number;
  speed: number;
  size: number;
  opacity: number;
  char: string;
}

interface Ornament {
  row: number;
  col: number;
  char: string;
  color: string;
  blinkSpeed: number;
  phase: number;
}

function generateOrnaments(): Ornament[] {
  const ornaments: Ornament[] = [];
  const treeAreaRows = [3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18];

  for (const row of treeAreaRows) {
    const line = TREE_ROWS[row];
    const startIdx = line.indexOf('▲');
    const endIdx = line.lastIndexOf('▲');
    if (startIdx === -1) continue;

    const width = endIdx - startIdx;
    const numOrnaments = Math.floor(width / 4) + 1;

    for (let i = 0; i < numOrnaments; i++) {
      const col = startIdx + Math.floor(Math.random() * width);
      ornaments.push({
        row,
        col,
        char: ORNAMENT_CHARS[Math.floor(Math.random() * ORNAMENT_CHARS.length)],
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        blinkSpeed: 0.5 + Math.random() * 2,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }
  return ornaments;
}

function generateSnowflakes(count: number): Snowflake[] {
  const snowChars = ['❄', '❅', '❆', '•', '∗'];
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100 - 100,
    speed: 0.3 + Math.random() * 0.7,
    size: 10 + Math.random() * 16,
    opacity: 0.3 + Math.random() * 0.7,
    char: snowChars[Math.floor(Math.random() * snowChars.length)],
  }));
}

export default function App() {
  const [ornaments] = useState<Ornament[]>(() => generateOrnaments());
  const [snowflakes, setSnowflakes] = useState<Snowflake[]>(() => generateSnowflakes(60));
  const [time, setTime] = useState(0);
  const [starGlow, setStarGlow] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((t) => t + 0.05);
      setStarGlow((g) => (g + 1) % 360);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const snowInterval = setInterval(() => {
      setSnowflakes((prev) =>
        prev.map((flake) => ({
          ...flake,
          y: flake.y > 100 ? -5 : flake.y + flake.speed,
          x: flake.x + Math.sin(time + flake.id) * 0.1,
        }))
      );
    }, 30);
    return () => clearInterval(snowInterval);
  }, [time]);

  const renderTreeLine = useCallback(
    (rowIndex: number) => {
      const line = TREE_ROWS[rowIndex];
      const chars = line.split('');
      const rowOrnaments = ornaments.filter((o) => o.row === rowIndex);

      return chars.map((char, colIdx) => {
        const ornament = rowOrnaments.find((o) => o.col === colIdx);

        if (rowIndex === 0) {
          // Star on top
          const glow = Math.sin(time * 2) * 0.3 + 0.7;
          const hue = (starGlow + colIdx * 10) % 360;
          return (
            <span
              key={colIdx}
              style={{
                color: `hsl(${hue}, 100%, ${50 + glow * 30}%)`,
                textShadow: `0 0 ${10 + glow * 20}px hsl(${hue}, 100%, 70%)`,
                fontSize: '1.4em',
              }}
            >
              {char}
            </span>
          );
        }

        if (ornament && char === '▲') {
          const brightness = Math.sin(time * ornament.blinkSpeed + ornament.phase) * 0.5 + 0.5;
          return (
            <span
              key={colIdx}
              style={{
                color: ornament.color,
                opacity: 0.3 + brightness * 0.7,
                textShadow: `0 0 ${brightness * 12}px ${ornament.color}`,
              }}
            >
              {ornament.char}
            </span>
          );
        }

        if (char === '▲') {
          const green = Math.sin(time * 0.5 + colIdx * 0.3 + rowIndex * 0.2) * 20 + 100;
          return (
            <span
              key={colIdx}
              style={{
                color: `rgb(0, ${green}, 0)`,
                textShadow: `0 0 3px rgba(0, ${green}, 0, 0.3)`,
              }}
            >
              {char}
            </span>
          );
        }

        if (char === '█') {
          return (
            <span
              key={colIdx}
              style={{
                color: '#8B4513',
                textShadow: '0 0 2px rgba(139, 69, 19, 0.5)',
              }}
            >
              {char}
            </span>
          );
        }

        return <span key={colIdx}>{char}</span>;
      });
    },
    [ornaments, time, starGlow]
  );

  return (
    <div
      className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center"
      style={{
        background: 'radial-gradient(ellipse at center, #0a1628 0%, #000510 70%, #000000 100%)',
      }}
    >
      {/* Snowflakes */}
      {snowflakes.map((flake) => (
        <div
          key={flake.id}
          className="absolute pointer-events-none select-none"
          style={{
            left: `${flake.x}%`,
            top: `${flake.y}%`,
            fontSize: `${flake.size}px`,
            opacity: flake.opacity,
            color: '#ffffff',
            textShadow: '0 0 5px rgba(255,255,255,0.5)',
            transition: 'top 0.03s linear',
          }}
        >
          {flake.char}
        </div>
      ))}

      {/* Title */}
      <h1
        className="text-3xl md:text-5xl font-bold mb-8 text-center z-10 tracking-wider"
        style={{
          color: '#ffd700',
          textShadow: '0 0 20px rgba(255, 215, 0, 0.6), 0 0 40px rgba(255, 215, 0, 0.3)',
          fontFamily: 'monospace',
        }}
      >
        ✨ С Новым Годом! ✨
      </h1>

      {/* ASCII Tree */}
      <pre
        className="relative z-10 text-center leading-tight select-none"
        style={{
          fontFamily: "'Courier New', monospace",
          fontSize: 'clamp(10px, 2.5vw, 22px)',
          lineHeight: '1.3',
        }}
      >
        {TREE_ROWS.map((_, rowIndex) => (
          <div key={rowIndex} className="whitespace-pre">
            {renderTreeLine(rowIndex)}
          </div>
        ))}
      </pre>

      {/* Ground snow */}
      <div
        className="absolute bottom-0 left-0 right-0 h-16 z-5"
        style={{
          background: 'linear-gradient(to top, rgba(255,255,255,0.15), transparent)',
        }}
      />

      {/* Bottom message */}
      <p
        className="mt-8 text-lg md:text-xl z-10 text-center px-4"
        style={{
          color: '#88ccff',
          textShadow: '0 0 10px rgba(136, 204, 255, 0.4)',
          fontFamily: 'monospace',
        }}
      >
        🎄 Пусть новый год принесёт радость и счастье! 🎄
      </p>

      {/* Decorative lights at bottom */}
      <div className="flex gap-4 mt-6 z-10">
        {COLORS.map((color, i) => (
          <div
            key={i}
            className="w-3 h-3 rounded-full"
            style={{
              backgroundColor: color,
              opacity: Math.sin(time * (1 + i * 0.3) + i) * 0.4 + 0.6,
              boxShadow: `0 0 ${8 + Math.sin(time * 2 + i) * 5}px ${color}`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
