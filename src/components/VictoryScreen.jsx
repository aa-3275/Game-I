import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';

const VictoryScreen = ({ score, patternText, type, onReplay, correctValues, target, stars = 3 }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(true);
    // Trigger Confetti
    if (stars === 3) {
        confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFD700', '#FF69B4', '#00BFFF', '#50C878'] // Gold, Pink, Blue, Green
        });
    }
  }, [stars]);

  // Determine Image based on stars
  const getVictoryImage = () => {
      if (stars === 3) return './char/char_victory.png';
      if (stars === 2) return './char/chara_idle.png';
      return './char/char_incorrect.png';
  };

  return (
    <div className={`victory-overlay ${show ? 'show' : ''}`}>
      <div className="victory-card">
        
        {/* Victory Image (Masked) */}
        <div className="victory-icon-container">
            <div className="victory-avatar" style={{ background: stars < 3 ? '#e0e0e0' : '#FFCA28' }}>
                <img src={getVictoryImage()} alt="Victory" className="victory-img" />
            </div>
        </div>

        {/* Title & Subtitle */}
        <h2 className="victory-title">{stars === 3 ? "Brilliant!" : stars === 2 ? "Great Job!" : "Good Try!"}</h2>
        <p className="victory-subtitle">
            You built the whole {type === 'MULTIPLE' ? 'Number Web' : 'Factor Map'}! 
            You can see the {type === 'MULTIPLE' ? 'skip-count' : 'factor'} pattern now — {stars === 3 ? "amazing work!" : "keep practicing!"}
        </p>

        {/* Stars */}
        <div className="victory-stars">
            {Array.from({ length: 3 }).map((_, i) => (
                <span key={i} style={{ 
                    animationDelay: `${i * 0.2}s`, 
                    opacity: i < stars ? 1 : 0.3,
                    filter: i < stars ? 'none' : 'grayscale(100%)'
                }}>⭐</span>
            ))}
        </div>

        {/* Pattern Insight Box */}
        <div className="pattern-insight-box">
             <div className="insight-header">
                 <span className="insight-label">PATTERN INSIGHT</span>
                 <div className="insight-check">✓</div>
             </div>
             <div className="insight-text">
                 {type === 'MULTIPLE' 
                    ? `Adding ${target} each time creates the multiples!` 
                    : `These numbers divide ${target} perfectly!`}
             </div>
             
             {/* Sequence Row */}
             <div className="insight-sequence">
                 {correctValues && correctValues.slice(0, 7).map((val, i) => (
                     <div key={i} className="insight-node">{val}</div>
                 ))}
                 {correctValues && correctValues.length > 7 && <div className="insight-node">...</div>}
             </div>
        </div>

        {/* Actions */}
        <div style={{display: 'flex', justifyContent: 'center'}}>
            <button className="btn-next" onClick={onReplay}>
                NEXT <span>→</span>
            </button>
        </div>

      </div>
    </div>
  );
};

export default VictoryScreen;
