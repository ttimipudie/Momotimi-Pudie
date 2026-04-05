
import React, { useState, useEffect, useRef } from 'react';

interface LetterHubProps {
  letters: string[];
  onWordSubmit: (word: string) => void;
}

const LetterHub: React.FC<LetterHubProps> = ({ letters, onWordSubmit }) => {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [currentWord, setCurrentWord] = useState("");
  const hubRef = useRef<HTMLDivElement>(null);

  const handleLetterClick = (index: number) => {
    if (selectedIndices.includes(index)) {
      // If clicking the last selected, deselect it
      if (selectedIndices[selectedIndices.length - 1] === index) {
        setSelectedIndices(prev => prev.slice(0, -1));
      }
      return;
    }
    setSelectedIndices(prev => [...prev, index]);
  };

  useEffect(() => {
    setCurrentWord(selectedIndices.map(i => letters[i]).join(""));
  }, [selectedIndices, letters]);

  const handleSubmit = () => {
    if (currentWord.length > 0) {
      onWordSubmit(currentWord);
      setSelectedIndices([]);
    }
  };

  const handleClear = () => {
    setSelectedIndices([]);
  };

  // Arrange letters in a circle
  const radius = 80;
  const center = 100;

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Current Word Display */}
      <div className="h-12 flex items-center justify-center">
        <div className="bg-[#fef9eb] border-2 border-[#8b4513] px-6 py-2 rounded-full min-w-[120px] text-center shadow-inner">
          <span className="title-font text-2xl font-bold tracking-widest text-[#5c4033]">
            {currentWord || "..."}
          </span>
        </div>
      </div>

      <div className="relative w-[200px] h-[200px]" ref={hubRef}>
        {/* The Hub Background */}
        <div className="absolute inset-0 bg-[#e6ccb2] rounded-full border-4 border-[#8b4513] shadow-lg opacity-40"></div>
        
        {letters.map((char, i) => {
          const angle = (i / letters.length) * 2 * Math.PI - Math.PI / 2;
          const x = center + radius * Math.cos(angle) - 20;
          const y = center + radius * Math.sin(angle) - 20;
          const isSelected = selectedIndices.includes(i);

          return (
            <button
              key={i}
              onClick={() => handleLetterClick(i)}
              style={{ left: x, top: y }}
              className={`
                absolute w-10 h-10 rounded-full flex items-center justify-center text-xl font-bold transition-all duration-200 shadow-md
                ${isSelected ? 'bg-[#8b4513] text-white scale-110' : 'bg-[#fef9eb] text-[#5c4033] hover:bg-[#d2b48c]'}
              `}
            >
              {char}
            </button>
          );
        })}

        {/* Action Center */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <button 
            onClick={handleSubmit}
            disabled={currentWord.length === 0}
            className={`
              pointer-events-auto w-14 h-14 rounded-full bg-[#b8860b] text-white flex items-center justify-center shadow-lg hover:bg-[#8b4513] transition-colors
              ${currentWord.length === 0 ? 'opacity-50 grayscale' : ''}
            `}
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex space-x-4">
        <button 
          onClick={handleClear}
          className="text-[#8b4513] hover:text-[#5c4033] font-bold text-sm underline flex items-center"
        >
          Clear
        </button>
        <button 
          onClick={() => {
            // Shuffle (very basic)
            setSelectedIndices([]);
          }}
          className="text-[#8b4513] hover:text-[#5c4033] font-bold text-sm underline"
        >
          Shuffle
        </button>
      </div>
    </div>
  );
};

export default LetterHub;
