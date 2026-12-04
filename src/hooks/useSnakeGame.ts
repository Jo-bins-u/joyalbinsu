import { useCallback, useEffect, useRef, useState } from 'react';
import type { Point } from '../types';

const GRID = 20;
const CANVAS_SIZE = 400;
const CELL = CANVAS_SIZE / GRID;
const TICK_MS = 130;
const HI_SCORE_KEY = 'snakeHi';

function randomFood(snake: Point[]): Point {
  let pos: Point;
  do {
    pos = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
  } while (snake.some((s) => s.x === pos.x && s.y === pos.y));
  return pos;
}

export function useSnakeGame(canvasRef: React.RefObject<HTMLCanvasElement>) {
  const [score, setScore] = useState(0);
  const [hiScore, setHiScore] = useState(0);
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);

  const snakeRef = useRef<Point[]>([{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }]);
  const dirRef = useRef<Point>({ x: 1, y: 0 });
  const nextDirRef = useRef<Point>({ x: 1, y: 0 });
  const foodRef = useRef<Point>({ x: 14, y: 10 });
  const loopRef = useRef<number | null>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#e9e2d5';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    ctx.strokeStyle = 'rgba(23,20,17,0.06)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID; i++) {
      ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, CANVAS_SIZE); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * CELL); ctx.lineTo(CANVAS_SIZE, i * CELL); ctx.stroke();
    }

    const food = foodRef.current;
    ctx.fillStyle = '#b7791f';
    ctx.shadowColor = '#b7791f';
    ctx.shadowBlur = 14;
    ctx.fillRect(food.x * CELL + 2, food.y * CELL + 2, CELL - 4, CELL - 4);
    ctx.shadowBlur = 0;

    snakeRef.current.forEach((seg, i) => {
      const alpha = i === 0 ? 1 : Math.max(0.25, 1 - i * 0.05);
      ctx.fillStyle = i === 0 ? '#d9442b' : `rgba(217,68,43,${alpha})`;
      ctx.shadowColor = '#d9442b';
      ctx.shadowBlur = i === 0 ? 16 : 4;
      const pad = i === 0 ? 1 : 2;
      ctx.fillRect(seg.x * CELL + pad, seg.y * CELL + pad, CELL - pad * 2, CELL - pad * 2);
    });
    ctx.shadowBlur = 0;
  }, [canvasRef]);

  const tick = useCallback(() => {
    dirRef.current = nextDirRef.current;
    const head = {
      x: snakeRef.current[0].x + dirRef.current.x,
      y: snakeRef.current[0].y + dirRef.current.y,
    };

    if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
      endGame();
      return;
    }
    if (snakeRef.current.some((s) => s.x === head.x && s.y === head.y)) {
      endGame();
      return;
    }

    snakeRef.current = [head, ...snakeRef.current];

    if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
      setScore((s) => {
        const next = s + 10;
        setHiScore((hi) => {
          if (next > hi) {
            localStorage.setItem(HI_SCORE_KEY, String(next));
            return next;
          }
          return hi;
        });
        return next;
      });
      foodRef.current = randomFood(snakeRef.current);
    } else {
      snakeRef.current = snakeRef.current.slice(0, -1);
    }
    draw();
  }, [draw]);

  function endGame() {
    setRunning(false);
    setGameOver(true);
    if (loopRef.current) window.clearInterval(loopRef.current);
  }

  const start = useCallback(() => {
    if (loopRef.current) window.clearInterval(loopRef.current);
    snakeRef.current = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    dirRef.current = { x: 1, y: 0 };
    nextDirRef.current = { x: 1, y: 0 };
    foodRef.current = randomFood(snakeRef.current);
    setScore(0);
    setGameOver(false);
    setStarted(true);
    setRunning(true);
    draw();
    loopRef.current = window.setInterval(tick, TICK_MS);
  }, [draw, tick]);

  const setDirection = useCallback((key: string) => {
    if (!running) return;
    const d = dirRef.current;
    switch (key) {
      case 'ArrowUp': case 'w': case 'W':
        if (d.y === 0) nextDirRef.current = { x: 0, y: -1 };
        break;
      case 'ArrowDown': case 's': case 'S':
        if (d.y === 0) nextDirRef.current = { x: 0, y: 1 };
        break;
      case 'ArrowLeft': case 'a': case 'A':
        if (d.x === 0) nextDirRef.current = { x: -1, y: 0 };
        break;
      case 'ArrowRight': case 'd': case 'D':
        if (d.x === 0) nextDirRef.current = { x: 1, y: 0 };
        break;
    }
  }, [running]);

  useEffect(() => {
    const stored = parseInt(localStorage.getItem(HI_SCORE_KEY) || '0', 10);
    setHiScore(stored);
    draw();
  }, [draw]);

  // Only steer the snake while the board is actually on screen.
  const onScreenRef = useRef(false);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const io = new IntersectionObserver(([entry]) => { onScreenRef.current = entry.isIntersecting; }, { threshold: 0.5 });
    io.observe(canvas);
    return () => io.disconnect();
  }, [canvasRef]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const arrowKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'W', 'a', 'A', 's', 'S', 'd', 'D'];
      if (!arrowKeys.includes(e.key)) return;
      // Leave the keys alone when someone is typing (contact form, admin
      // fields…), using a shortcut, or the game isn't in view — otherwise
      // W/A/S/D would be swallowed and the arrow keys couldn't scroll the page.
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!onScreenRef.current) return;
      e.preventDefault();
      if (!running) {
        start();
        return;
      }
      setDirection(e.key);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [running, start, setDirection]);

  useEffect(() => () => {
    if (loopRef.current) window.clearInterval(loopRef.current);
  }, []);

  // Touch: swipe on the board to steer (or to start), so the game works on phones.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let sx = 0;
    let sy = 0;
    const onStart = (e: TouchEvent) => {
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    };
    const onEnd = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      const dx = t.clientX - sx;
      const dy = t.clientY - sy;
      if (!running) {
        start();
        return;
      }
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return; // a tap, not a swipe
      setDirection(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : dy > 0 ? 'ArrowDown' : 'ArrowUp');
    };
    canvas.addEventListener('touchstart', onStart, { passive: true });
    canvas.addEventListener('touchend', onEnd);
    return () => {
      canvas.removeEventListener('touchstart', onStart);
      canvas.removeEventListener('touchend', onEnd);
    };
  }, [canvasRef, running, start, setDirection]);

  return { score, hiScore, running, gameOver, started, start };
}
