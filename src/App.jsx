import React, { useState, useEffect } from 'react';
import GameBoard from './components/GameBoard';
import VictoryScreen from './components/VictoryScreen';
import { generateQuestion } from './utils/gameLogic';
import { playTone, speak, playBGM } from './utils/soundManager';

function App() {
  const [gameData, setGameData] = useState(null);
  const [foundIds, setFoundIds] = useState([]);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [wrongCount, setWrongCount] = useState(0);
  const [gameStatus, setGameStatus] = useState('HOME'); // PLAYING, WIN, HOME
  const [charState, setCharState] = useState('IDLE'); // IDLE, CORRECT, WRONG

  // Initialize Game
  useEffect(() => {
     // Initial Load (Silent) - Don't use loadNewLevel() as it sets PLAYING
    const data = generateQuestion(1);
    setGameData(data);
    // gameStatus is already HOME
  }, []);

  const loadNewLevel = () => {
    // Pass current level state to generator
    const data = generateQuestion(level);
    setGameData(data);
    setFoundIds([]);
    setWrongCount(0);
    setGameStatus('PLAYING');
    setCharState('IDLE');
    
    // Intro Voice
    setTimeout(() => {
      speak(`Find all ${data.type === 'FACTOR' ? 'factors' : 'multiples'} of ${data.target}`);
    }, 500);
  };

  const handleStart = () => {
      // Regenerate question for current level (or level 1 if we want full reset)
      // Assuming we want to restart the level or generate a new one. 
      // User asked for "refresh logic and random Question".
      const data = generateQuestion(level);
      setGameData(data);
      setFoundIds([]); // Ensure these are clear
      setWrongCount(0); // Ensure these are clear
      
      setGameStatus('PLAYING');
      playTone('correct'); // Start sound feedback
      playBGM(); // Start Background Music
      
      // Intro Voice
      setTimeout(() => {
          speak(`Find all ${data.type === 'FACTOR' ? 'factors' : 'multiples'} of ${data.target}`);
      }, 500);
  };

  // Move arrays outside or keep stable.
  const CORRECT_PHRASES = ["Awesome", "Great work", "Top-notch", "Amazing Job"];
  const WRONG_PHRASES = ["Retry", "Keep going", "Better luck next time", "Oops!", "Oh no!", "Try again"];
  
  // Refs to maintain the pool of available phrases without re-renders
  const correctPool = React.useRef([...CORRECT_PHRASES]);
  const wrongPool = React.useRef([...WRONG_PHRASES]);

  const getUniquePhrase = (poolRef, originalList) => {
      if (poolRef.current.length === 0) {
          poolRef.current = [...originalList];
      }
      const index = Math.floor(Math.random() * poolRef.current.length);
      const phrase = poolRef.current[index];
      poolRef.current.splice(index, 1); // Remove used phrase
      return phrase;
  };

  const handleNodeClick = (nodeData) => {
    if (gameStatus === 'WIN' || gameStatus === 'HOME') return;
    if (foundIds.includes(nodeData.id)) return; // Already found

  // ... inside handleNodeClick

    if (nodeData.isCorrect) {
      // Correct!
      setCharState('CORRECT');
      setTimeout(() => setCharState('IDLE'), 1500); // Reset after 1.5s
      
      playTone('correct');
      // Random encouraging phrase from unique pool
      const phrase = getUniquePhrase(correctPool, CORRECT_PHRASES);
      speak(phrase);

      const newFound = [...foundIds, nodeData.id];
      setFoundIds(newFound);
      
      // Play line sound if we are connecting
      if (newFound.length > 1) {
          setTimeout(() => playTone('line'), 100);
      }
      
      // Check Win
      if (newFound.length === gameData.totalCorrect) {
        // LEVEL COMPLETE SEQUENCE START
        setGameStatus('COMPLETING');
        
        // Wait for visual effect (3 seconds) before showing Victory Screen
        setTimeout(() => {
            setGameStatus('WIN');
            setScore(filter => filter + 100);
            playTone('win');
            speak("Brilliant! You built the Web!");
        }, 3000);
      } else {
         setScore(s => s + 10);
      }
    } else {
       // ... existing wrong logic
       setCharState('WRONG');
       setTimeout(() => setCharState('IDLE'), 1500);
      
       playTone('wrong');
       // Random error phrase from unique pool
       const phrase = getUniquePhrase(wrongPool, WRONG_PHRASES);
       speak(phrase);
      
       const node = document.querySelectorAll('.number-node')[nodeData.id]; 
       if(node) {
          node.classList.add('wrong');
          setTimeout(() => node.classList.remove('wrong'), 500);
       }
      
       setWrongCount(wc => {
          const newCount = wc + 1;
          if (newCount === 3) {
             speak("Here is a hint.");
          }
          return newCount;
       });
    }
  };

  if (!gameData) return <div className="loading">Loading Grid...</div>;

  // Resolve Image Path
  const getCharImage = () => {
      if (charState === 'CORRECT') return 'char/char_correct.png';
      if (charState === 'WRONG') return 'char/char_incorrect.png';
      return 'char/chara_idle.png';
  };

  return (
    <>

      {gameStatus === 'HOME' && (
          <div className="home-screen">
              <img 
                src="char/start.png" 
                alt="Start Game" 
                className="btn-start-img"
                onClick={handleStart}
              />
          </div>
      )}

    {/* Global Header Overlay */}
    <div className="global-header"> <img 
            src="./header/logo.png" 
            alt="Logo" 
            className="global-logo" 
        />
        <div className="header-right-controls">
            {gameStatus !== 'HOME' && (
                <img 
                    src="./header/home.png" 
                    alt="Home" 
                    className="home-btn" 
                    onClick={() => {
                        setGameStatus('HOME');
                        setFoundIds([]);
                        setWrongCount(0);
                        setScore(0);
                        // Optional: Reset level or keep current? 'Home' usually implies Main Menu restart.
                        // If we want to keep level progress, we wouldn't reset level.
                        // But for a true "Home" experience, let's just go to HOME state.
                        // The App component initializes with generating question(1).
                        // We might need to ensure state is clean if they start again.
                    }}
                />
            )}
            <img 
                src="./header/fullscreen_btn.png" 
                alt="Fullscreen" 
                className="fullscreen-btn" 
                onClick={() => {
                    if (!document.fullscreenElement) {
                        document.documentElement.requestFullscreen();
                    } else {
                        if (document.exitFullscreen) {
                            document.exitFullscreen();
                        }
                    }
                }}
            />
        </div>
    </div>

    {gameStatus === 'WIN' && (
        <VictoryScreen 
           score={score} 
           patternText={gameData.patternText}
           type={gameData.type}
           correctValues={gameData.correctValues}
           target={gameData.target}
           stars={wrongCount <= 1 ? 3 : wrongCount <= 5 ? 2 : 1}
           onReplay={() => {
               const nextLevel = level + 1;
               setLevel(nextLevel);
               // We need to call loadNewLevel, but accessing the *future* state 'nextLevel' inside it normally requires passing it or useEffect.
               // Simpler: Just set it here and call generator manually or rely on useEffect dependancy if we had one (we don't for level only).
               // Let's fix loadNewLevel scope or just do this:
               const data = generateQuestion(nextLevel);
               setGameData(data);
               setFoundIds([]);
               setWrongCount(0);
               setGameStatus('PLAYING');
               setTimeout(() => speak(`Find all ${data.type === 'FACTOR' ? 'factors' : 'multiples'} of ${data.target}`), 500);
           }} 
        />
    )}

    <div className={`game-container ${gameStatus === 'COMPLETING' ? 'completing' : ''}`} style={{ opacity: gameStatus === 'HOME' ? 0 : 1, transition: 'opacity 0.5s' }}>

      {/* Header */}
      <div className="header">
        <div className="game-title">
             <span style={{animation: 'bounce 2s infinite'}}>🕸️</span>
             <div>
                Number Web
                <div style={{fontSize: '0.9rem', opacity: 0.8, fontWeight: '500'}}>
                    Level {level} || {level <= 10 ? 'Easy' : level <= 20 ? 'Medium' : 'Hard'}
                </div>
             </div>
        </div>
        <div className="progress-bar-container">
            <span className="progress-label">Progress:</span>
            <div className="progress-bar">
                <div 
                    className="progress-fill" 
                    style={{width: `${(foundIds.length / gameData.totalCorrect) * 100}%`}}
                ></div>
            </div>
            <span className="progress-label">{foundIds.length}/{gameData.totalCorrect}</span>
        </div>
      </div>

      {/* Left Panel */}
      <div className="left-panel">
          <div className={`character-card ${charState.toLowerCase()}`}>
               <div style={{position: 'relative', width: 'fit-content', margin: '0 auto'}}>
                    <div className="character-avatar">
                        <img src={getCharImage()} alt="Character" className="character-img" />
                    </div>
                    <div className="character-name-badge">Nyra</div>
               </div>
               
               <div className="guide-title">Your Guide</div>
               


               <div className={`speech-bubble ${charState !== 'IDLE' ? charState.toLowerCase() : ''}`} key={charState}>
                   <div style={{fontWeight: '700', marginBottom: '5px', fontSize: '1.3rem'}}>
                       {(() => {
                           const type = gameData.type === 'FACTOR' ? 'factor' : 'multiple';
                           if (charState === 'CORRECT') return `Yes! That is a ${type} of ${gameData.target}!`;
                           if (charState === 'WRONG') return `Oops! Not a ${type} of ${gameData.target}.`;
                           return `Find ${type}s of ${gameData.target}!`;
                       })()}
                   </div>
                   <div style={{fontSize: '1rem', fontWeight: '500', color: 'inherit'}}>
                       {charState === 'CORRECT' ? "Watch the line connect!" : 
                        charState === 'WRONG' ? "Try another number." : 
                        "Tap numbers to build the web."}
                   </div>
                   {/* Note: User wanted specific text in mockup, but game logic is dynamic. 
                       I will keep static text for now to match visual, or I can start with "Welcome" 
                   */}
                   {foundIds.length === 0 ? (
                       <div style={{marginTop:'-5px', fontSize:'0.95rem'}}>
                           Welcome to Number Web!<br/>
                           Find multiples of 3 to start.
                       </div>
                   ) : null}
               </div>

          </div>
          
          <div className="instruction-box">
               <div className="instruction-title">📋 Your Mission</div>
               <div style={{lineHeight: '1.4', color: '#4A4A6A'}}>
                   Find every {gameData.type === 'FACTOR' ? 'factor' : 'multiple'} of {gameData.target}! Tap them to build the web.
               </div>
          </div>

          <div className="stat-group">
               <div className="stat-card">
                   <div style={{fontSize: '2rem', fontWeight: '700', color: 'var(--deep-purple)'}}>{foundIds.length}</div>
                   <div style={{fontSize: '0.8rem'}}>Correct</div>
               </div>
               <div className="stat-card">
                   <div style={{fontSize: '2rem', fontWeight: '700', color: 'var(--error-red)'}}>{wrongCount}</div>
                   <div style={{fontSize: '0.8rem'}}>Wrong</div>
               </div>
          </div>
      </div>

      {/* Center Grid */}
      <div className="grid-bg-panel">
        <div style={{
            fontSize: '1.5rem', 
            fontWeight: '700', 
            color: 'var(--deep-purple)', 
            background: 'linear-gradient(90deg, var(--pastel-mint), var(--pastel-blue))', 
            padding: '10px 30px', 
            borderRadius: '50px',
            boxShadow: '0 5px 15px rgba(0,0,0,0.05)'
        }}>
            {foundIds.length === 0 ? "Tap the first number to start sequence!" : "Follow the sequence to complete the web!"}
        </div>
        <GameBoard 
            gridData={gameData.gridObj} 
            selectedIds={foundIds} 
            foundIds={foundIds}
            onNodeClick={handleNodeClick}
        />
      </div>

      {/* Right Panel */}
      <div className="right-panel">
          <div className="target-card">
              <div style={{fontSize: '1.2rem', marginBottom: '10px'}}>Find {gameData.type === 'FACTOR' ? 'factors' : 'multiples'} of:</div>
              <div className="target-number">{gameData.target}</div>
          </div>

          <div className="pattern-box">
              <div style={{display:'flex', gap:'5px', marginBottom:'15px', color:'var(--deep-purple)', fontWeight:'700', fontSize:'1.2rem', alignItems: 'center'}}>
                  <span style={{color: '#FFD700', fontSize: '1.4rem'}}>★</span> PATTERN WEB
              </div>
              <div className="pattern-grid">
                  {(() => {
                      // Get all correct node IDs from gridData, sorted by value
                      const allCorrectIds = Object.keys(gameData.gridObj)
                        .filter(key => gameData.gridObj[key].isCorrect)
                        .map(key => parseInt(key))
                        .sort((a,b) => gameData.gridObj[a].value - gameData.gridObj[b].value);

                      return allCorrectIds.map((id, index) => {
                          const isFound = foundIds.includes(id);
                          const value = gameData.gridObj[id].value;
                          
                          return (
                              <React.Fragment key={id}>
                                  <div className={`pattern-node-small ${isFound ? 'found' : 'unknown'}`}>
                                      {isFound ? value : '?'}
                                  </div>
                                  {index < allCorrectIds.length - 1 && (
                                      <div className="pattern-arrow">→</div>
                                  )}
                              </React.Fragment>
                          );
                      });
                  })()}
              </div>
          </div>
      </div>
    </div>
    </>
  );
}


export default App;
