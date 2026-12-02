import { useRef } from 'react';
import { Gamepad2 } from 'lucide-react';
import Reveal from './Reveal';
import SectionHeader from './SectionHeader';
import { useSnakeGame } from '../hooks/useSnakeGame';

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { score, hiScore, gameOver, started, start } = useSnakeGame(canvasRef);

  return (
    <section id="game">
      <Reveal><SectionHeader icon={<Gamepad2 size={18} />} title="Mini Game" color="#23407a" /></Reveal>
      {/* The board "powers on" with the scroll: an iris opens from its centre while the panel settles. */}
      <div className="snake-fx" data-sfx data-sfx-start="0.95" data-sfx-end="0.35">
      <div className="snake-wrapper">
        <div className="snake-sidebar">
          <p>Take a break. Guide the snake across the grid and collect food to grow. Don't hit the walls or yourself.</p>
          <div className="snake-stats">
            <div className="snake-stat-row">
              <span className="label">Score</span>
              <span className="value">{score}</span>
            </div>
            <div className="snake-stat-row">
              <span className="label">Best</span>
              <span className="value">{hiScore}</span>
            </div>
          </div>
          <span className="snake-kbd">
            <span className="for-keys">Arrow keys or WASD to move</span>
            <span className="for-touch">Swipe on the board to steer</span>
          </span>
          <button className="snake-btn primary" onClick={start}>
            {started ? 'Restart' : 'Start Game'}
          </button>
        </div>
        <div className="snake-area">
          <canvas id="snake-canvas" ref={canvasRef} width={400} height={400} />
          {!started && (
            <div className="snake-start-overlay">
              <span className="for-keys">Click Start or press any arrow key to begin</span>
              <span className="for-touch">Tap the board or Start to begin</span>
            </div>
          )}
          {gameOver && (
            <div id="snake-gameover" className="show">
              <h3>Game Over</h3>
              <p>The snake has left the building.</p>
              <span className="final-score">{score}</span>
              <button className="snake-btn primary" onClick={start}>Restart</button>
            </div>
          )}
        </div>
      </div>
      </div>
    </section>
  );
}
