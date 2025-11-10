import React, { useState, useEffect } from 'react';
import { X, Circle, Users, Trophy, RefreshCw, Zap } from 'lucide-react';

const TicTacToeOnline = () => {
  const [gameId, setGameId] = useState('');
  const [playerId, setPlayerId] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [isInGame, setIsInGame] = useState(false);
  const [board, setBoard] = useState(Array(9).fill(null));
  const [xMoves, setXMoves] = useState([]);
  const [oMoves, setOMoves] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState('X');
  const [winner, setWinner] = useState(null);
  const [mySymbol, setMySymbol] = useState(null);
  const [opponent, setOpponent] = useState(null);
  const [waitingForOpponent, setWaitingForOpponent] = useState(false);
  const [showRules, setShowRules] = useState(true);

  // تحميل بيانات اللعبة من التخزين
  useEffect(() => {
    if (gameId && isInGame) {
      loadGameState();
      const interval = setInterval(loadGameState, 1000);
      return () => clearInterval(interval);
    }
  }, [gameId, isInGame]);

  const loadGameState = async () => {
    try {
      const gameData = await window.storage.get(`game:${gameId}`, true);
      if (gameData) {
        const game = JSON.parse(gameData.value);
        setBoard(game.board);
        setXMoves(game.xMoves);
        setOMoves(game.oMoves);
        setCurrentPlayer(game.currentPlayer);
        setWinner(game.winner);
        
        if (game.player1 && game.player2) {
          setWaitingForOpponent(false);
          if (game.player1.id === playerId) {
            setOpponent(game.player2.name);
          } else {
            setOpponent(game.player1.name);
          }
        }
      }
    } catch (error) {
      console.log('تحميل اللعبة...');
    }
  };

  const saveGameState = async (newBoard, newXMoves, newOMoves, newPlayer, newWinner = null) => {
    try {
      const gameData = await window.storage.get(`game:${gameId}`, true);
      if (gameData) {
        const game = JSON.parse(gameData.value);
        game.board = newBoard;
        game.xMoves = newXMoves;
        game.oMoves = newOMoves;
        game.currentPlayer = newPlayer;
        game.winner = newWinner;
        await window.storage.set(`game:${gameId}`, JSON.stringify(game), true);
      }
    } catch (error) {
      console.error('خطأ في حفظ اللعبة:', error);
    }
  };

  const createGame = async () => {
    if (!playerName.trim()) {
      alert('الرجاء إدخال اسمك!');
      return;
    }

    const newGameId = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newPlayerId = Math.random().toString(36).substring(2, 15);
    
    const gameData = {
      id: newGameId,
      board: Array(9).fill(null),
      xMoves: [],
      oMoves: [],
      currentPlayer: 'X',
      winner: null,
      player1: { id: newPlayerId, name: playerName, symbol: 'X' },
      player2: null,
      createdAt: Date.now()
    };

    try {
      await window.storage.set(`game:${newGameId}`, JSON.stringify(gameData), true);
      setGameId(newGameId);
      setPlayerId(newPlayerId);
      setMySymbol('X');
      setIsInGame(true);
      setWaitingForOpponent(true);
      setShowRules(false);
    } catch (error) {
      alert('خطأ في إنشاء اللعبة. حاول مرة أخرى.');
    }
  };

  const joinGame = async () => {
    if (!playerName.trim() || !gameId.trim()) {
      alert('الرجاء إدخال اسمك ورمز اللعبة!');
      return;
    }

    try {
      const gameData = await window.storage.get(`game:${gameId.toUpperCase()}`, true);
      
      if (!gameData) {
        alert('اللعبة غير موجودة! تحقق من الرمز.');
        return;
      }

      const game = JSON.parse(gameData.value);
      
      if (game.player2) {
        alert('اللعبة ممتلئة بالفعل!');
        return;
      }

      const newPlayerId = Math.random().toString(36).substring(2, 15);
      game.player2 = { id: newPlayerId, name: playerName, symbol: 'O' };
      
      await window.storage.set(`game:${gameId.toUpperCase()}`, JSON.stringify(game), true);
      
      setPlayerId(newPlayerId);
      setMySymbol('O');
      setIsInGame(true);
      setOpponent(game.player1.name);
      setWaitingForOpponent(false);
      setShowRules(false);
      setGameId(gameId.toUpperCase());
    } catch (error) {
      alert('خطأ في الانضمام للعبة. حاول مرة أخرى.');
    }
  };

  const checkWinner = (currentBoard) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    for (let line of lines) {
      const [a, b, c] = line;
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return currentBoard[a];
      }
    }
    return null;
  };

  const handleClick = async (index) => {
    if (winner || board[index] || currentPlayer !== mySymbol || waitingForOpponent) return;

    const newBoard = [...board];
    let newXMoves = [...xMoves];
    let newOMoves = [...oMoves];

    if (currentPlayer === 'X') {
      newXMoves.push(index);
      if (newXMoves.length > 3) {
        const oldestMove = newXMoves.shift();
        newBoard[oldestMove] = null;
      }
      newBoard[index] = 'X';
    } else {
      newOMoves.push(index);
      if (newOMoves.length > 3) {
        const oldestMove = newOMoves.shift();
        newBoard[oldestMove] = null;
      }
      newBoard[index] = 'O';
    }

    const newWinner = checkWinner(newBoard);
    const nextPlayer = currentPlayer === 'X' ? 'O' : 'X';

    setBoard(newBoard);
    setXMoves(newXMoves);
    setOMoves(newOMoves);
    setCurrentPlayer(nextPlayer);
    setWinner(newWinner);

    await saveGameState(newBoard, newXMoves, newOMoves, nextPlayer, newWinner);
  };

  const resetGame = async () => {
    const newBoard = Array(9).fill(null);
    const newXMoves = [];
    const newOMoves = [];
    const newPlayer = 'X';
    
    setBoard(newBoard);
    setXMoves(newXMoves);
    setOMoves(newOMoves);
    setCurrentPlayer(newPlayer);
    setWinner(null);

    await saveGameState(newBoard, newXMoves, newOMoves, newPlayer, null);
  };

  const leaveGame = () => {
    setIsInGame(false);
    setGameId('');
    setPlayerId('');
    setPlayerName('');
    setBoard(Array(9).fill(null));
    setXMoves([]);
    setOMoves([]);
    setCurrentPlayer('X');
    setWinner(null);
    setMySymbol(null);
    setOpponent(null);
    setWaitingForOpponent(false);
  };

  if (!isInGame) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 p-4 flex items-center justify-center">
        <div className="max-w-2xl w-full">
          {showRules && (
            <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-6 mb-6">
              <h2 className="text-2xl font-bold text-purple-600 mb-4 flex items-center gap-2">
                <Zap className="text-yellow-500" />
                قواعد اللعبة 🎮
              </h2>
              <div className="space-y-3 text-gray-700">
                <p className="font-semibold">✨ القاعدة الأساسية:</p>
                <p className="bg-purple-50 p-3 rounded-lg">
                  كل لاعب يقدر يحط <span className="font-bold text-purple-600">3 رموز فقط</span> على اللوح!
                </p>
                <p className="font-semibold">🔄 التحدي:</p>
                <p className="bg-blue-50 p-3 rounded-lg">
                  لما تحط الرمز الرابع، <span className="font-bold text-blue-600">أول رمز يختفي تلقائياً</span>
                </p>
                <p className="font-semibold">🎯 الهدف:</p>
                <p className="bg-green-50 p-3 rounded-lg">
                  أول لاعب يصنع <span className="font-bold text-green-600">صف من 3 رموز متتالية</span> يفوز! ✅
                </p>
              </div>
              <button
                onClick={() => setShowRules(false)}
                className="mt-4 w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white py-2 rounded-lg font-bold hover:shadow-lg transition"
              >
                فهمت! 🚀
              </button>
            </div>
          )}

          <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-8">
            <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              لعبة إكس و أو
            </h1>
            <p className="text-center text-gray-600 mb-8">إصدار التحدي 🎮</p>

            <div className="space-y-4">
              <input
                type="text"
                placeholder="اسمك 👤"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="w-full px-4 py-3 border-2 border-purple-300 rounded-lg focus:border-purple-500 focus:outline-none text-lg"
                dir="rtl"
              />

              <button
                onClick={createGame}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-lg font-bold text-lg hover:shadow-lg transition flex items-center justify-center gap-2"
              >
                <Users size={24} />
                إنشاء لعبة جديدة 🎮
              </button>

              <div className="flex items-center gap-2">
                <div className="flex-1 h-px bg-gray-300"></div>
                <span className="text-gray-500 font-bold">أو</span>
                <div className="flex-1 h-px bg-gray-300"></div>
              </div>

              <input
                type="text"
                placeholder="رمز اللعبة 🔑"
                value={gameId}
                onChange={(e) => setGameId(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 border-2 border-blue-300 rounded-lg focus:border-blue-500 focus:outline-none text-lg text-center font-bold"
                maxLength={6}
              />

              <button
                onClick={joinGame}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 text-white py-4 rounded-lg font-bold text-lg hover:shadow-lg transition"
              >
                الانضمام للعبة 🎯
              </button>

              {!showRules && (
                <button
                  onClick={() => setShowRules(true)}
                  className="w-full text-purple-600 py-2 font-semibold hover:underline"
                >
                  عرض القواعد مرة أخرى 📖
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 p-4 flex items-center justify-center">
      <div className="max-w-2xl w-full">
        {/* معلومات اللعبة */}
        <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-6 mb-4">
          <div className="flex justify-between items-center mb-4">
            <div>
              <p className="text-sm text-gray-600">رمز اللعبة</p>
              <p className="text-2xl font-bold text-purple-600">{gameId}</p>
            </div>
            <button
              onClick={leaveGame}
              className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-red-600 transition"
            >
              مغادرة ❌
            </button>
          </div>

          {waitingForOpponent ? (
            <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4 text-center">
              <p className="text-yellow-800 font-bold text-lg">⏳ انتظار لاعب آخر...</p>
              <p className="text-yellow-600 text-sm mt-2">
                شارك الرمز: <span className="font-bold">{gameId}</span>
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div
                className={`p-4 rounded-lg ${
                  mySymbol === 'X'
                    ? 'bg-purple-100 border-2 border-purple-500'
                    : 'bg-gray-100'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <X className="text-purple-600" />
                  <span className="font-bold">
                    {mySymbol === 'X' ? playerName : opponent}
                  </span>
                </div>
                <div className="flex gap-1">
                   {[0, 1, 2].map((i) => (
                    <div
      key={i}
      className={`w-8 h-8 rounded ${i < (xMoves?.length || 0) ? 'bg-purple-500' : 'bg-gray-300'}`}
    ></div>
  ))}
                </div>
              </div>

              <div
                className={`p-4 rounded-lg ${
                  mySymbol === 'O'
                    ? 'bg-cyan-100 border-2 border-cyan-500'
                    : 'bg-gray-100'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Circle className="text-cyan-600" />
                  <span className="font-bold">
                    {mySymbol === 'O' ? playerName : opponent}
                  </span>
                </div>
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <div
      key={i}
      className={`w-8 h-8 rounded-full ${i < (oMoves?.length || 0) ? 'bg-cyan-500' : 'bg-gray-300'}`}
    ></div>
  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* اللوحة */}
        <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-8">
          {winner ? (
            <div className="text-center mb-6">
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-2" />
              <h2 className="text-3xl font-bold text-green-600">
                {winner === mySymbol ? 'فزت! 🎉' : 'خسرت! 😢'}
              </h2>
              <p className="text-gray-600 mt-2">
                الفائز:{' '}
                {winner === 'X'
                  ? mySymbol === 'X'
                    ? playerName
                    : opponent
                  : mySymbol === 'O'
                  ? playerName
                  : opponent}
              </p>
            </div>
          ) : !waitingForOpponent && (
            <div className="text-center mb-6">
              <p className="text-xl font-bold text-gray-700">
                {currentPlayer === mySymbol
                  ? '🎯 دورك!'
                  : '⏳ انتظر دور خصمك...'}
              </p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 mb-6">
  {(board || Array(9).fill(null)).map((cell, index) => (

              <button
                key={index}
                onClick={() => handleClick(index)}
                disabled={
                  waitingForOpponent || winner || cell || currentPlayer !== mySymbol
                }
                className={`aspect-square rounded-xl text-5xl font-bold transition-all ${
                  cell
                    ? cell === 'X'
                      ? 'bg-purple-500 text-white shadow-lg'
                      : 'bg-cyan-500 text-white shadow-lg'
                    : 'bg-gray-100 hover:bg-gray-200 hover:shadow-md'
                } ${
                  currentPlayer !== mySymbol || waitingForOpponent || winner
                    ? 'cursor-not-allowed opacity-50'
                    : 'cursor-pointer'
                }`}
              >
                {cell === 'X' && <X className="w-full h-full p-4" />}
                {cell === 'O' && <Circle className="w-full h-full p-4" />}
              </button>
            ))}
          </div>

          {winner && (
            <button
              onClick={resetGame}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-lg font-bold text-lg hover:shadow-lg transition flex items-center justify-center gap-2"
            >
              <RefreshCw size={20} />
              لعب مرة أخرى 🎮
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TicTacToeOnline;
