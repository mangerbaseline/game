import { useState, useRef, useEffect } from 'react';
import './index.css';

const QUIZ_QUESTIONS = [
  { text: "What is 2 + 2?", answer: 4, options: [3, 4, 5] },
  { text: "What is 5 + 3?", answer: 8, options: [7, 8, 9] },
  { text: "What is 10 - 7?", answer: 3, options: [3, 4, 5] },
  { text: "What is 4 x 3?", answer: 12, options: [10, 12, 14] },
  { text: "What is 15 ÷ 3?", answer: 5, options: [4, 5, 6] },
  { text: "What is 9 + 10?", answer: 19, options: [19, 21, 18] },
  { text: "What is 7 x 7?", answer: 49, options: [47, 49, 54] },
  { text: "What is 20 - 8?", answer: 12, options: [12, 14, 16] },
  { text: "What is 6 x 6?", answer: 36, options: [32, 36, 38] },
  { text: "What is 18 ÷ 2?", answer: 9, options: [7, 8, 9] },
  { text: "What is 11 + 11?", answer: 22, options: [20, 22, 24] },
  { text: "What is 3 x 8?", answer: 24, options: [22, 24, 26] },
  { text: "What is 25 - 15?", answer: 10, options: [5, 10, 15] },
  { text: "What is 8 + 7?", answer: 15, options: [13, 15, 17] },
  { text: "What is 100 ÷ 10?", answer: 10, options: [10, 50, 100] }
];

export default function App() {
  const [gameState, setGameState] = useState('idle'); 
  const [score, setScore] = useState(null);
  const [attempts, setAttempts] = useState(3);
  
  // Level 2 states
  const [level2Data, setLevel2Data] = useState(null);
  const [level2Progress, setLevel2Progress] = useState({ score: 0, round: 1, total: 10 });
  const [level2Feedback, setLevel2Feedback] = useState(null); // 'correct' or 'incorrect'

  const startTimeRef = useRef(0);
  const timeoutIdRef = useRef(null);

  const startGame = () => {
    if (attempts <= 0) return;
    setGameState('waiting');
    setScore(null);
    setLevel2Feedback(null);
    
    const waitTime = Math.floor(Math.random() * 3500) + 1500;
    timeoutIdRef.current = setTimeout(() => {
      setGameState('ready');
      startTimeRef.current = Date.now();
    }, waitTime);
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('.game-btn') || e.target.closest('.moving-target')) return;
    
    if (gameState === 'idle') {
      startGame();
    } else if (gameState === 'waiting') {
      clearTimeout(timeoutIdRef.current);
      setGameState('early');
      setAttempts(a => Math.max(0, a - 1));
    } else if (gameState === 'ready') {
      const reactionTime = Date.now() - startTimeRef.current;
      setScore(reactionTime);
      setGameState('result');
      setAttempts(a => Math.max(0, a - 1));
    } else if (gameState === 'result' || gameState === 'early' || gameState === 'level2_finished') {
      if (attempts > 0) startGame();
    }
  };

  const generateLevel2Round = () => {
    const q = QUIZ_QUESTIONS[Math.floor(Math.random() * QUIZ_QUESTIONS.length)];
    const colors = ['red', 'yellow', 'green'].sort(() => Math.random() - 0.5);
    const anims = ['float-1', 'float-2', 'float-3'].sort(() => Math.random() - 0.5);
    const ops = [...q.options].sort(() => Math.random() - 0.5);
    
    const targets = ops.map((val, i) => ({
      value: val,
      colorClass: `target-${colors[i]}`,
      animClass: anims[i] // Unique animation for every target to prevent overlapping
    }));

    return { question: q.text, answer: q.answer, targets };
  };

  const startLevel2 = () => {
    setLevel2Progress({ score: 0, round: 1, total: 10 });
    setLevel2Data(generateLevel2Round());
    setLevel2Feedback(null);
    setGameState('level2');
  };

  const answerLevel2 = (value) => {
    if (level2Feedback) return; // Prevent double clicks
    
    const isCorrect = value === level2Data.answer;
    const newScore = isCorrect ? level2Progress.score + 1 : level2Progress.score;
    const nextRound = level2Progress.round + 1;
    
    // Show visual feedback flash
    setLevel2Feedback(isCorrect ? 'correct' : 'incorrect');
    
    setTimeout(() => {
      setLevel2Feedback(null);
      if (nextRound > level2Progress.total) {
        setLevel2Progress(prev => ({ ...prev, score: newScore }));
        setGameState('level2_finished');
      } else {
        setLevel2Progress({ score: newScore, round: nextRound, total: level2Progress.total });
        setLevel2Data(generateLevel2Round());
      }
    }, 400);
  };

  useEffect(() => {
    return () => clearTimeout(timeoutIdRef.current);
  }, []);

  return (
    <div className={`app-container state-${gameState}`} onPointerDown={handlePointerDown}>
      <div className="bg-grid"></div>
      <div className="vignette"></div>

      <header className="hud-header">
        <div className="logo-container">
          <div className="logo-icon">⚡</div>
          <div className="logo-text">REACT<span>ION</span></div>
        </div>
        <div className="hud-stats">
          <div className="hud-label">ENERGY</div>
          <div className="energy-bars">
            {[1, 2, 3].map(i => (
              <div key={i} className={`energy-bar ${i <= attempts ? 'active' : 'depleted'}`}></div>
            ))}
          </div>
        </div>
      </header>

      <main className="game-screen">
        {gameState === 'idle' && (
          <div className="screen-content intro-screen">
            <h1 className="glitch-title" data-text="SYSTEM READY">SYSTEM READY</h1>
            <p className="instruction-text">Prepare for calibration. Tap screen on <span className="text-green">GREEN</span>.</p>
            <button className="game-btn start-btn pulse-glow" onClick={startGame}>
              TAP TO INITIATE
            </button>
          </div>
        )}

        {gameState === 'waiting' && (
          <div className="screen-content danger-screen">
            <div className="alert-icon pulse-fast">⚠️</div>
            <h2 className="alert-title">STANDBY...</h2>
            <div className="scanline"></div>
          </div>
        )}

        {gameState === 'ready' && (
          <div className="screen-content flash-screen">
            <div className="crosshair"></div>
            <h2 className="impact-title">STRIKE!</h2>
          </div>
        )}

        {gameState === 'early' && (
          <div className="screen-content penalty-screen">
            <h2 className="glitch-title" data-text="MISFIRE">MISFIRE</h2>
            <p className="instruction-text">Premature action detected.</p>
            {attempts > 0 ? (
              <button className="game-btn secondary-btn mt-4" onClick={startGame}>RECALIBRATE</button>
            ) : (
              <div className="game-over-text">SYSTEM LOCKDOWN</div>
            )}
          </div>
        )}

        {gameState === 'result' && (
          <div className="screen-content result-screen">
            <div className="score-display">
              <span className="score-value">{score}</span>
              <span className="score-unit">ms</span>
            </div>
            
            <div className="glass-panel mt-4">
              <h3 className="panel-title">GLOBAL RANKING</h3>
              <div className="leaderboard">
                <div className="lb-row highlight">
                  <span className="rank text-accent">#1</span>
                  <span className="name">YOU</span>
                  <span className="time text-accent">{score}ms</span>
                </div>
                <div className="lb-row">
                  <span className="rank">#2</span>
                  <span className="name">GUEST_0X</span>
                  <span className="time">245ms</span>
                </div>
              </div>
            </div>

            <div className="actions-row mt-6 flex gap-4">
              {attempts > 0 ? (
                <button className="game-btn start-btn pulse-glow" onClick={startGame}>AGAIN</button>
              ) : (
                <button className="game-btn secondary-btn" disabled>OUT OF ENERGY</button>
              )}
              <button className="game-btn premium-btn pulse-glow" onClick={startLevel2}>PLAY LEVEL 2</button>
            </div>
            
            {attempts <= 0 && (
              <div className="glass-panel paywall-panel mt-6">
                <h3 className="text-accent mb-2">ENERGY DEPLETED</h3>
                <button className="game-btn premium-btn w-full">UNLOCK PREMIUM [5€]</button>
              </div>
            )}
          </div>
        )}

        {gameState === 'level2' && level2Data && (
          <div className="screen-content level2-screen">
            <div className="level2-header mb-4 w-full flex justify-between px-4">
              <span className="text-accent font-bold">ROUND {level2Progress.round} / {level2Progress.total}</span>
              <span className="text-green font-bold">SCORE: {level2Progress.score}</span>
            </div>
            
            <div className={`quiz-question glass-panel mb-8 transition-colors ${level2Feedback === 'correct' ? 'bg-green-overlay' : level2Feedback === 'incorrect' ? 'bg-red-overlay' : ''}`}>
              <h3 className="text-2xl font-bold">{level2Data.question}</h3>
              <p className="text-sm text-muted mt-2">
                {level2Feedback === 'correct' ? <span className="text-green">CORRECT!</span> : 
                 level2Feedback === 'incorrect' ? <span className="text-red">WRONG!</span> : 
                 "Tap the correct moving orb."}
              </p>
            </div>
            
            <div className="target-container" style={{ pointerEvents: level2Feedback ? 'none' : 'auto' }}>
              {level2Data.targets.map((t, i) => (
                <button 
                  key={`${level2Progress.round}-${i}`} 
                  className={`moving-target ${t.colorClass} ${t.animClass}`}
                  onPointerDown={(e) => { e.stopPropagation(); answerLevel2(t.value); }}
                >
                  {t.value}
                </button>
              ))}
            </div>
          </div>
        )}

        {gameState === 'level2_finished' && (
          <div className="screen-content result-screen">
            <h2 className="glitch-title text-accent my-4" data-text="LEVEL 2 COMPLETE">LEVEL 2 COMPLETE</h2>
            
            <div className="glass-panel mt-4 text-center p-8">
              <h3 className="panel-title justify-center mb-4">FINAL SCORE</h3>
              <div className="score-display justify-center">
                <span className="score-value">{level2Progress.score}</span>
                <span className="score-unit">/ {level2Progress.total}</span>
              </div>
              <p className="mt-4 text-muted">
                {level2Progress.score === 10 ? "Flawless victory! You are a human calculator." :
                 level2Progress.score >= 7 ? "Great job! Keep practicing." :
                 "Training subroutine failed. Try again."}
              </p>
            </div>

            <button className="game-btn start-btn mt-8 pulse-glow" onClick={startGame}>RETURN TO MAIN MENU</button>
          </div>
        )}

      </main>
    </div>
  );
}
