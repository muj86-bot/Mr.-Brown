import React, { useState, useRef } from 'react';
import { GamePhase, Player, Role, CATEGORIES } from './types';
import { generateGameData } from './services/geminiService';
import { Button } from './components/Button';
import { 
  UserGroupIcon, 
  EyeSlashIcon, 
  SparklesIcon, 
  ArrowPathIcon,
  CheckCircleIcon,
  FaceSmileIcon,
  UserIcon,
  HandRaisedIcon
} from '@heroicons/react/24/outline';

export default function App() {
  // Game State
  const [phase, setPhase] = useState<GamePhase>(GamePhase.SETUP);
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  
  // Registration / Reveal Flow State
  const [currentNameInput, setCurrentNameInput] = useState('');
  const [isViewingWord, setIsViewingWord] = useState(false);
  const [isPassing, setIsPassing] = useState(false); // Valid during REGISTRATION

  // Word State
  const [civilianWord, setCivilianWord] = useState<string>('');
  const [mrWhiteWord, setMrWhiteWord] = useState<string>('');
  const [currentCategory, setCurrentCategory] = useState<string>('');
  
  const [isLoading, setIsLoading] = useState(false);

  // Configuration State
  const [playerCount, setPlayerCount] = useState(4);
  const [mrWhiteCount, setMrWhiteCount] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<string>('Random');

  const nameInputRef = useRef<HTMLInputElement>(null);

  // --- Handlers ---

  const handleStartGame = async () => {
    setIsLoading(true);

    // Fetch Word Logic
    const data = await generateGameData(selectedCategory);
    
    setCivilianWord(data.civilianWord);
    setMrWhiteWord(data.mrWhiteWord);
    setCurrentCategory(data.category);

    // Role Distribution Logic
    const newPlayers: Player[] = Array.from({ length: playerCount }, (_, i) => ({
      id: i + 1,
      name: '', // Name will be filled during registration
      role: Role.CIVILIAN,
      isRevealed: false
    }));

    // Randomly assign Mr. White(s)
    let whitesAssigned = 0;
    while (whitesAssigned < mrWhiteCount) {
      const randomIndex = Math.floor(Math.random() * playerCount);
      if (newPlayers[randomIndex].role !== Role.MR_WHITE) {
        newPlayers[randomIndex].role = Role.MR_WHITE;
        whitesAssigned++;
      }
    }

    setPlayers(newPlayers);
    setCurrentPlayerIndex(0);
    setIsPassing(false); // First player doesn't need to pass to themselves
    setPhase(GamePhase.REGISTRATION);
    setIsLoading(false);
  };

  const handleNameSubmit = () => {
    if (!currentNameInput.trim()) return;

    const updatedPlayers = [...players];
    updatedPlayers[currentPlayerIndex].name = currentNameInput.trim();
    setPlayers(updatedPlayers);
    setIsViewingWord(true);
  };

  const handleNextPlayer = () => {
    setCurrentNameInput('');
    setIsViewingWord(false);
    
    if (currentPlayerIndex < players.length - 1) {
      setCurrentPlayerIndex(prev => prev + 1);
      setIsPassing(true);
    } else {
      setPhase(GamePhase.PLAYING);
    }
  };

  const handleReadyToPass = () => {
    setIsPassing(false);
    // Focus input after a short delay to ensure render
    setTimeout(() => nameInputRef.current?.focus(), 100);
  };

  const handleVoteReveal = (playerId: number) => {
    const updatedPlayers = players.map(p => 
      p.id === playerId ? { ...p, isRevealed: true } : p
    );
    setPlayers(updatedPlayers);
  };

  const handleRestart = () => {
    setPhase(GamePhase.SETUP);
    setPlayers([]);
    setCurrentPlayerIndex(0);
    setCivilianWord('');
    setMrWhiteWord('');
    setCurrentNameInput('');
    setIsViewingWord(false);
    setIsPassing(false);
  };

  // --- Helpers ---
  
  const getAliveStats = () => {
    const totalWhites = players.filter(p => p.role === Role.MR_WHITE).length;
    const foundWhites = players.filter(p => p.role === Role.MR_WHITE && p.isRevealed).length;
    return { totalWhites, foundWhites, allFound: totalWhites === foundWhites };
  };

  const { totalWhites, foundWhites, allFound } = getAliveStats();

  // --- Renders ---

  const renderSetup = () => (
    <div className="flex flex-col h-full max-w-md mx-auto p-6 space-y-8 animate-fade-in pb-24">
      <div className="text-center space-y-2 mt-8">
        <h1 className="text-4xl font-black text-white tracking-tighter uppercase">
          Mr. <span className="text-indigo-500">White</span>
        </h1>
        <p className="text-gray-400 text-sm">Pass & Play • Impostor Mode</p>
      </div>

      <div className="bg-gray-800/50 p-6 rounded-2xl border border-gray-700 space-y-6">
        {/* Player Count Slider */}
        <div className="space-y-3">
          <div className="flex justify-between items-center text-white">
            <span className="font-semibold flex items-center gap-2">
              <UserGroupIcon className="w-5 h-5 text-indigo-400" />
              Players
            </span>
            <span className="bg-indigo-900/50 text-indigo-300 px-3 py-1 rounded-lg font-mono font-bold">
              {playerCount}
            </span>
          </div>
          <input 
            type="range" 
            min="3" 
            max="15" 
            value={playerCount} 
            onChange={(e) => {
              const count = parseInt(e.target.value);
              setPlayerCount(count);
              if (mrWhiteCount >= count) setMrWhiteCount(count - 1);
            }}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
        </div>

        {/* Mr White Count Slider */}
        <div className="space-y-3">
          <div className="flex justify-between items-center text-white">
            <span className="font-semibold flex items-center gap-2">
              <EyeSlashIcon className="w-5 h-5 text-red-400" />
              Mr. Whites
            </span>
            <span className="bg-red-900/20 text-red-300 px-3 py-1 rounded-lg font-mono font-bold">
              {mrWhiteCount}
            </span>
          </div>
          <input 
            type="range" 
            min="1" 
            max={Math.max(1, Math.floor(playerCount / 2))} 
            value={mrWhiteCount} 
            onChange={(e) => setMrWhiteCount(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-red-500"
          />
        </div>
      </div>

      {/* Category Selection */}
      <div className="space-y-3">
        <h3 className="text-gray-300 font-semibold text-sm uppercase tracking-wider">Category</h3>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setSelectedCategory('AI Surprise')}
            className={`p-4 rounded-xl text-left border transition-all ${
              selectedCategory === 'AI Surprise' 
                ? 'bg-gradient-to-br from-indigo-600 to-purple-700 border-indigo-400 text-white shadow-lg shadow-indigo-500/20' 
                : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
            }`}
          >
            <SparklesIcon className="w-6 h-6 mb-2" />
            <div className="font-bold">AI Surprise</div>
            <div className="text-xs opacity-70">Totally random</div>
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`p-3 rounded-xl text-center text-sm font-medium border transition-all ${
                selectedCategory === cat 
                  ? 'bg-indigo-900/60 border-indigo-500 text-white' 
                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-750'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <Button onClick={handleStartGame} fullWidth disabled={isLoading}>
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <ArrowPathIcon className="w-5 h-5 animate-spin" /> Generating...
          </span>
        ) : "Start Game"}
      </Button>
    </div>
  );

  const renderRegistration = () => {
    // 1. Pass Device Screen
    if (isPassing) {
      return (
        <div className="flex flex-col h-full justify-center items-center p-8 max-w-md mx-auto animate-fade-in text-center">
          <div className="bg-gray-800 p-8 rounded-full mb-8 border-4 border-gray-700">
             <HandRaisedIcon className="w-20 h-20 text-indigo-400 animate-pulse" />
          </div>
          <h2 className="text-3xl font-black text-white mb-4">Pass the Device</h2>
          <p className="text-gray-400 text-lg mb-8">
            Please pass to the next player.
          </p>
          <Button onClick={handleReadyToPass} fullWidth>
            I am Player {currentPlayerIndex + 1}
          </Button>
        </div>
      );
    }

    const player = players[currentPlayerIndex];

    // 2. Name Entry Screen
    if (!isViewingWord) {
      return (
        <div className="flex flex-col h-full justify-center p-6 max-w-md mx-auto animate-fade-in">
          <div className="text-center mb-12">
            <div className="inline-block bg-gray-800 px-4 py-1 rounded-full text-gray-400 text-xs font-mono mb-4">
              PLAYER {currentPlayerIndex + 1} OF {players.length}
            </div>
            <h2 className="text-3xl font-bold text-white">Who are you?</h2>
          </div>

          <div className="space-y-6">
             <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <UserIcon className="h-6 w-6 text-gray-500" />
                </div>
                <input
                  ref={nameInputRef}
                  type="text"
                  value={currentNameInput}
                  onChange={(e) => setCurrentNameInput(e.target.value)}
                  placeholder="Enter your name"
                  maxLength={12}
                  className="w-full bg-gray-800 border-2 border-gray-700 rounded-2xl py-4 pl-12 pr-4 text-white text-xl placeholder-gray-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                />
             </div>
             <Button 
                onClick={handleNameSubmit} 
                fullWidth 
                disabled={!currentNameInput.trim()}
             >
               Reveal My Word
             </Button>
          </div>
        </div>
      );
    }

    // 3. Reveal Word Screen
    const displayWord = player.role === Role.MR_WHITE ? mrWhiteWord : civilianWord;
    return (
      <div className="flex flex-col h-full justify-between p-6 max-w-md mx-auto animate-fade-in">
         <div className="text-center mt-10">
            <div className="inline-block bg-indigo-900/30 text-indigo-300 px-4 py-1 rounded-full text-xs font-bold mb-4">
               HELLO, {player.name.toUpperCase()}
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">
              Memorize This!
            </h2>
            <p className="text-gray-400">
              This is your secret word for the game.
            </p>
         </div>

         <div className="w-full bg-gray-800 border-2 border-indigo-500/50 rounded-3xl p-10 text-center shadow-2xl shadow-indigo-900/20 animate-slide-up">
            <div className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-4">Your Word</div>
            <h3 className="text-4xl font-black text-white mb-6 uppercase tracking-tight break-words leading-tight">
              {displayWord}
            </h3>
            <div className="inline-block bg-gray-700 px-3 py-1 rounded text-xs text-gray-400">
              Category: {currentCategory}
            </div>
         </div>

         <Button onClick={handleNextPlayer} fullWidth variant="primary">
           {currentPlayerIndex === players.length - 1 ? "Start Game" : "Got it, Pass Device"}
         </Button>
      </div>
    );
  };

  const renderPlaying = () => {
    return (
      <div className="flex flex-col h-full p-6 max-w-md mx-auto animate-fade-in pb-20">
         <div className="text-center mb-6 mt-4">
            <h2 className="text-3xl font-black text-white mb-2">Identify Mr. White</h2>
            <p className="text-gray-400 text-sm">
              Discuss, then tap a player to reveal their true identity.
            </p>
            
            <div className="flex justify-center gap-4 mt-4">
               <div className="bg-gray-800 px-4 py-2 rounded-lg border border-gray-700">
                  <div className="text-xs text-gray-500 uppercase">Found</div>
                  <div className="text-xl font-bold text-red-400">{foundWhites} / {mrWhiteCount}</div>
               </div>
               <div className="bg-gray-800 px-4 py-2 rounded-lg border border-gray-700">
                  <div className="text-xs text-gray-500 uppercase">Category</div>
                  <div className="text-xl font-bold text-indigo-400 truncate max-w-[120px]">{currentCategory}</div>
               </div>
            </div>
         </div>

         {allFound && (
            <div className="mb-6 p-4 bg-green-500/20 border border-green-500/50 rounded-xl flex items-center gap-3 text-green-200 animate-slide-up">
              <CheckCircleIcon className="w-8 h-8 flex-shrink-0" />
              <div>
                <div className="font-bold text-lg">Civilians Win!</div>
                <div className="text-sm opacity-80">All impostors have been found.</div>
              </div>
            </div>
         )}

         <div className="grid grid-cols-2 gap-3 overflow-y-auto pb-4">
           {players.map((player) => {
             const isEliminated = player.isRevealed;
             const isWhite = player.role === Role.MR_WHITE;
             
             return (
               <button
                 key={player.id}
                 disabled={isEliminated}
                 onClick={() => handleVoteReveal(player.id)}
                 className={`relative h-32 rounded-2xl p-4 flex flex-col items-center justify-center transition-all duration-500 ${
                   isEliminated
                     ? isWhite
                       ? 'bg-red-900/40 border-2 border-red-500'
                       : 'bg-indigo-900/40 border-2 border-indigo-500'
                     : 'bg-gray-800 border-2 border-gray-700 hover:border-gray-500 active:scale-95'
                 }`}
               >
                 {isEliminated ? (
                   <div className="animate-fade-in text-center">
                     {isWhite ? (
                        <>
                          <EyeSlashIcon className="w-10 h-10 text-red-500 mx-auto mb-2" />
                          <div className="text-red-400 font-bold text-sm uppercase">Mr. White</div>
                          <div className="text-red-300/60 text-xs mt-1">{mrWhiteWord}</div>
                        </>
                     ) : (
                        <>
                          <FaceSmileIcon className="w-10 h-10 text-indigo-500 mx-auto mb-2" />
                          <div className="text-indigo-400 font-bold text-sm uppercase">Civilian</div>
                        </>
                     )}
                   </div>
                 ) : (
                   <div className="text-center">
                      <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-3 text-xl font-bold text-gray-400">
                        {player.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="text-white font-bold truncate max-w-[120px] px-2">{player.name}</div>
                   </div>
                 )}
               </button>
             );
           })}
         </div>

         {allFound && (
            <div className="mt-auto pt-4">
              <Button onClick={handleRestart} fullWidth variant="primary">
                Play Again
              </Button>
            </div>
         )}
         
         {!allFound && (
            <div className="mt-auto pt-4">
               <Button onClick={handleRestart} fullWidth variant="ghost">
                 Abort Game
               </Button>
            </div>
         )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans selection:bg-indigo-500/30">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-900/20 rounded-full blur-3xl opacity-30"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-3xl opacity-30"></div>
      </div>

      <div className="relative h-screen overflow-y-auto">
        {phase === GamePhase.SETUP && renderSetup()}
        {phase === GamePhase.REGISTRATION && renderRegistration()}
        {(phase === GamePhase.PLAYING || phase === GamePhase.GAME_OVER) && renderPlaying()}
      </div>
    </div>
  );
}
