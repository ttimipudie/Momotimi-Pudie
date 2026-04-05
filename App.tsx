
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { generateLevel } from './services/geminiService';
import { LevelData, WordData } from './types';
import WordSearchGrid from './components/WordSearchGrid';
import CharacterModal from './components/CharacterModal';

const COLORS = [
  'rgba(56, 189, 248, 0.4)', // Sky
  'rgba(129, 140, 248, 0.4)', // Indigo
  'rgba(52, 211, 153, 0.4)', // Emerald
  'rgba(251, 113, 133, 0.4)', // Rose
  'rgba(250, 204, 21, 0.4)'   // Yellow
];

const SOUNDS = {
  FOUND: 'https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3',
  COMPLETE: 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3',
  HINT: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3'
};

const App: React.FC = () => {
  const [level, setLevel] = useState(1);
  const [allUsedNames, setAllUsedNames] = useState<string[]>([]);
  const [levelData, setLevelData] = useState<LevelData | null>(null);
  const [grid, setGrid] = useState<string[][]>([]);
  const [loading, setLoading] = useState(true);
  const [foundWordIds, setFoundWordIds] = useState<string[]>([]);
  const [foundDetails, setFoundDetails] = useState<{ id: string, start: {x: number, y: number}, end: {x: number, y: number}, color: string }[]>([]);
  const [modalWord, setModalWord] = useState<WordData | null>(null);
  const [isLevelComplete, setIsLevelComplete] = useState(false);
  
  // UI Settings & Features
  const [showWordList, setShowWordList] = useState(true);
  const [showTimer, setShowTimer] = useState(true);
  const [showHints, setShowHints] = useState(true);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [hintsRemaining, setHintsRemaining] = useState(3);
  const [activeHintPos, setActiveHintPos] = useState<{x: number, y: number} | null>(null);

  const timerRef = useRef<number | null>(null);

  const playSound = useCallback((soundUrl: string) => {
    if (isSoundEnabled) {
      const audio = new Audio(soundUrl);
      audio.volume = 0.4;
      audio.play().catch(e => console.debug("Audio play blocked", e));
    }
  }, [isSoundEnabled]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (!loading && !isLevelComplete) {
      timerRef.current = window.setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [loading, isLevelComplete]);

  const generateGrid = useCallback((data: LevelData) => {
    const size = data.gridSize;
    const newGrid = Array.from({ length: size }, () => Array(size).fill(''));
    const wordPlacements: typeof foundDetails = [];

    data.words.forEach((w, index) => {
      let placed = false;
      let attempts = 0;
      while (!placed && attempts < 100) {
        const isHorizontal = Math.random() > 0.5;
        const x = Math.floor(Math.random() * (isHorizontal ? size - w.word.length : size));
        const y = Math.floor(Math.random() * (isHorizontal ? size : size - w.word.length));
        
        let collision = false;
        for (let i = 0; i < w.word.length; i++) {
          const cx = isHorizontal ? x + i : x;
          const cy = isHorizontal ? y : y + i;
          if (newGrid[cy][cx] !== '' && newGrid[cy][cx] !== w.word[i]) {
            collision = true;
            break;
          }
        }

        if (!collision) {
          for (let i = 0; i < w.word.length; i++) {
            const cx = isHorizontal ? x + i : x;
            const cy = isHorizontal ? y : y + i;
            newGrid[cy][cx] = w.word[i];
          }
          wordPlacements.push({
            id: w.id,
            start: { x, y },
            end: { x: isHorizontal ? x + w.word.length - 1 : x, y: isHorizontal ? y : y + w.word.length - 1 },
            color: COLORS[index % COLORS.length]
          });
          placed = true;
        }
        attempts++;
      }
    });

    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (newGrid[y][x] === '') {
          newGrid[y][x] = alphabet[Math.floor(Math.random() * alphabet.length)];
        }
      }
    }

    setGrid(newGrid);
    return wordPlacements;
  }, []);

  const loadLevel = useCallback(async (lvl: number, avoidNames: string[]) => {
    setLoading(true);
    setIsLevelComplete(false);
    setFoundWordIds([]);
    setFoundDetails([]);
    setTimerSeconds(0);
    setHintsRemaining(3);
    setActiveHintPos(null);
    try {
      const data = await generateLevel(lvl, avoidNames);
      const placements = generateGrid(data);
      data.words = data.words.map(w => ({
        ...w,
        startPos: placements.find(p => p.id === w.id)?.start,
        endPos: placements.find(p => p.id === w.id)?.end
      }));
      
      // Update the global list of used names to keep them fresh
      const newNames = data.words.map(w => w.word);
      setAllUsedNames(prev => {
        const combined = [...prev, ...newNames];
        // Keep only the last 40 names to avoid bloating the prompt while maintaining variety
        return combined.slice(-40);
      });
      
      setLevelData(data);
    } catch (error) {
      console.error("Failed to load level:", error);
    } finally {
      setLoading(false);
    }
  }, [generateGrid]);

  useEffect(() => {
    loadLevel(level, allUsedNames);
  }, [level, loadLevel]);

  const handleWordSelected = (selectedWord: string) => {
    if (!levelData) return;
    const reversed = selectedWord.split('').reverse().join('');
    
    const matched = levelData.words.find(w => 
      (w.word === selectedWord || w.word === reversed) && !foundWordIds.includes(w.id)
    );

    if (matched) {
      playSound(SOUNDS.FOUND);
      setFoundWordIds(prev => [...prev, matched.id]);
      const detail = {
        id: matched.id,
        start: matched.startPos!,
        end: matched.endPos!,
        color: COLORS[foundWordIds.length % COLORS.length]
      };
      setFoundDetails(prev => [...prev, detail]);
      setModalWord(matched);
      setActiveHintPos(null);
    }
  };

  const useHint = () => {
    if (!levelData || hintsRemaining <= 0 || isLevelComplete) return;
    
    const unfoundWords = levelData.words.filter(w => !foundWordIds.includes(w.id));
    if (unfoundWords.length > 0) {
      playSound(SOUNDS.HINT);
      const randomWord = unfoundWords[Math.floor(Math.random() * unfoundWords.length)];
      if (randomWord.startPos) {
        setActiveHintPos(randomWord.startPos);
        setHintsRemaining(prev => prev - 1);
        setTimeout(() => setActiveHintPos(null), 3000);
      }
    }
  };

  useEffect(() => {
    if (levelData && foundWordIds.length === levelData.words.length && levelData.words.length > 0) {
      playSound(SOUNDS.COMPLETE);
      setTimeout(() => setIsLevelComplete(true), 1500);
    }
  }, [foundWordIds, levelData, playSound]);

  const nextLevel = () => {
    setLevel(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 space-y-4">
        <div className="animate-bounce text-6xl">📖</div>
        <p className="title-font text-2xl text-blue-400 animate-pulse">Preparing the Scrolls...</p>
      </div>
    );
  }

  if (!levelData) return null;

  return (
    <div className="min-h-screen flex flex-col items-center pb-12 px-4 bg-slate-950 text-slate-100">
      <header className="w-full max-w-4xl pt-8 pb-4 text-center">
        <h1 className="title-font text-4xl md:text-5xl font-bold text-blue-50 mb-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
          Bible Name Search
        </h1>
        <p className="text-blue-400 italic font-medium">{levelData.description}</p>
        
        <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
          <div className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-bold uppercase tracking-widest shadow-lg shadow-blue-900/20">
            Level {level}: {levelData.title}
          </div>
          {showTimer && (
            <div className="bg-slate-900 border-2 border-blue-500/30 text-blue-300 px-4 py-1 rounded-full text-sm font-bold font-mono shadow-inner">
              ⏳ {formatTime(timerSeconds)}
            </div>
          )}
        </div>

        {/* Visibility Toggles & Controls */}
        <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs font-bold text-slate-400 bg-slate-900/50 p-3 rounded-xl border border-slate-800 shadow-xl backdrop-blur-sm">
          <label className="flex items-center gap-2 cursor-pointer hover:text-blue-400 transition-colors">
            <input type="checkbox" checked={showWordList} onChange={e => setShowWordList(e.target.checked)} className="accent-blue-500" />
            Show Word List
          </label>
          <label className="flex items-center gap-2 cursor-pointer hover:text-blue-400 transition-colors">
            <input type="checkbox" checked={showTimer} onChange={e => setShowTimer(e.target.checked)} className="accent-blue-500" />
            Show Timer
          </label>
          <label className="flex items-center gap-2 cursor-pointer hover:text-blue-400 transition-colors">
            <input type="checkbox" checked={showHints} onChange={e => setShowHints(e.target.checked)} className="accent-blue-500" />
            Show Hints
          </label>
          <label className="flex items-center gap-2 cursor-pointer hover:text-blue-400 transition-colors">
            <input type="checkbox" checked={isSoundEnabled} onChange={e => setIsSoundEnabled(e.target.checked)} className="accent-blue-500" />
            Sound Effects
          </label>
          {showHints && (
            <button 
              onClick={useHint} 
              disabled={hintsRemaining <= 0 || isLevelComplete}
              className={`ml-2 px-3 py-1 rounded-lg border-2 transition-all shadow-md ${hintsRemaining > 0 ? 'bg-slate-800 border-blue-500 text-blue-400 hover:bg-blue-600 hover:text-white hover:border-blue-600' : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'}`}
            >
              💡 Hint ({hintsRemaining})
            </button>
          )}
        </div>
      </header>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Grid Area */}
        <div className="lg:col-span-7 flex flex-col items-center space-y-4">
          <WordSearchGrid 
            grid={grid} 
            onWordSelected={handleWordSelected} 
            foundWords={foundDetails}
            activeHintPos={activeHintPos}
          />
          <p className="text-slate-400 text-sm font-bold bg-slate-900/80 px-4 py-2 rounded-lg border border-slate-800 shadow-lg backdrop-blur-sm">
            Drag across the letters to find names!
          </p>
        </div>

        {/* Word List Area */}
        <div className={`lg:col-span-5 space-y-6 transition-all duration-500 ${showWordList ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
          <div className="bg-slate-900 p-6 rounded-2xl shadow-2xl border border-slate-800">
            <h3 className="title-font text-2xl font-bold text-slate-100 mb-6 flex items-center gap-2">
              <span>📜</span> Hidden Names
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              {levelData.words.map(w => {
                const isFound = foundWordIds.includes(w.id);
                return (
                  <div 
                    key={w.id} 
                    className={`flex items-center p-3 rounded-xl border-2 transition-all duration-300 ${
                      isFound 
                      ? 'bg-blue-950/40 border-blue-500/30 opacity-60' 
                      : 'bg-slate-800/40 border-slate-700/50 shadow-lg'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full mr-3 flex items-center justify-center text-xs font-bold ${
                      isFound ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-400'
                    }`}>
                      {isFound ? '✓' : '?'}
                    </div>
                    <span className={`text-lg font-bold tracking-wider ${isFound ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                      {w.word}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800">
              <div className="flex justify-between items-center text-slate-400 font-bold">
                <span>Progress:</span>
                <span>{foundWordIds.length} of {levelData.words.length} Found</span>
              </div>
              <div className="w-full bg-slate-950 h-4 rounded-full mt-2 overflow-hidden border border-slate-800">
                <div 
                  className="bg-blue-600 h-full transition-all duration-1000 shadow-[0_0_8px_rgba(37,99,235,0.5)]"
                  style={{ width: `${(foundWordIds.length / levelData.words.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {isLevelComplete && (
        <div className="fixed inset-0 bg-slate-950/90 flex items-center justify-center z-[100] p-6 animate-in fade-in backdrop-blur-md">
          <div className="bg-slate-900 border-4 border-blue-600 p-12 rounded-[2rem] max-w-md w-full text-center shadow-[0_0_50px_rgba(37,99,235,0.3)] transform animate-in zoom-in">
            <div className="text-8xl mb-6">🏆</div>
            <h2 className="title-font text-4xl font-bold text-slate-100 mb-4">Level Cleared!</h2>
            <p className="text-slate-400 mb-2 text-lg font-medium">
              Time: {formatTime(timerSeconds)}
            </p>
            <p className="text-slate-500 mb-8 text-lg font-medium">
              You've discovered the heroes of {levelData.title}! Ready for the next adventure?
            </p>
            <button 
              onClick={nextLevel}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-5 px-8 rounded-2xl text-2xl shadow-xl transition-all hover:scale-105 active:scale-95 shadow-blue-900/40"
            >
              Continue Journey →
            </button>
          </div>
        </div>
      )}

      {modalWord && (
        <CharacterModal 
          word={modalWord} 
          onClose={() => setModalWord(null)} 
        />
      )}

      <footer className="mt-16 text-slate-500 opacity-40 text-xs font-bold italic">
        Discover the names. Discover the faith.
      </footer>
    </div>
  );
};

export default App;
