
import React from 'react';
import { WordData } from '../types';

interface CharacterModalProps {
  word: WordData;
  onClose: () => void;
}

const CharacterModal: React.FC<CharacterModalProps> = ({ word, onClose }) => {
  return (
    <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center z-50 p-4 animate-in fade-in duration-300 backdrop-blur-md">
      <div className="bg-slate-900 border-4 border-blue-600 rounded-2xl shadow-2xl max-w-lg w-full p-8 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 border-blue-500/20 rounded-tl-2xl"></div>
        <div className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-blue-500/20 rounded-br-2xl"></div>
        
        <h2 className="title-font text-3xl font-bold text-slate-100 mb-4 text-center border-b-2 border-slate-800 pb-2">
          Character Spotlight: {word.word}
        </h2>
        
        <div className="space-y-4 text-slate-300">
          <div className="flex flex-col sm:flex-row sm:justify-between items-start gap-2">
            <div>
              <span className="font-bold text-blue-400">Meaning:</span>
              <p className="italic text-lg text-slate-100">"{word.meaning}"</p>
            </div>
            <div className="text-sm bg-blue-900/30 px-3 py-1 rounded-full border border-blue-500/30 text-blue-300">
              <span className="font-semibold">Root:</span> {word.origin}
            </div>
          </div>

          <div>
            <span className="font-bold text-blue-400">Biblical Narrative:</span>
            <p className="leading-relaxed text-md text-slate-400">{word.story}</p>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="mt-8 w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg shadow-blue-900/40 active:scale-95"
        >
          Blessed Knowledge!
        </button>
      </div>
    </div>
  );
};

export default CharacterModal;
