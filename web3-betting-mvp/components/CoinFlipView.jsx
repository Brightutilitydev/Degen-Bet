import React, { useState } from 'react';
import { CircleDot, Dices, Flame, Gem, Loader2, Spade, TrendingUp } from 'lucide-react';

const games = [
  { id: 'coinflip', label: 'Coin flip', icon: CircleDot, multiplier: 1.94 },
  { id: 'dice', label: 'Dice roll', icon: Dices, multiplier: 1.72 },
  { id: 'highcard', label: 'High card', icon: Spade, multiplier: 1.86 },
  { id: 'crash', label: 'Crash pulse', icon: Flame, multiplier: 2.37 },
];

const GameStyles = () => (
  <style dangerouslySetInnerHTML={{ __html: `
    .graphic-stage { perspective: 1000px; display: flex; justify-content: center; align-items: center; height: 160px; margin-bottom: 20px; }
    .anim-flip { animation: flip3d 0.6s linear infinite; transform-style: preserve-3d; }
    .anim-roll { animation: roll3d 0.5s ease-in-out infinite; }
    .anim-pulse { animation: pulsechart 1s ease-in-out infinite alternate; }
    .game-svg { width: 100px; height: 100px; filter: drop-shadow(0 10px 15px rgba(0, 0, 0, 0.5)); }
    .dice-dot { fill: var(--lime, #D8F879); }
    @keyframes flip3d { 0% { transform: rotateY(0deg); } 100% { transform: rotateY(360deg); } }
    @keyframes roll3d { 0% { transform: rotate(0deg) scale(1); } 50% { transform: rotate(180deg) scale(1.2); } 100% { transform: rotate(360deg) scale(1); } }
    @keyframes pulsechart { 0% { transform: scaleY(1); opacity: 0.7; } 100% { transform: scaleY(1.4); opacity: 1; } }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  ` }} />
);

const GameGraphic = ({ game, isLive, result }) => {
  if (game === 'coinflip') {
    const face = result?.rawOutcome;
    const resultColor = face === 'heads' ? '#10b981' : '#3b82f6';
    return <div className="graphic-stage"><div className={`w-24 h-24 rounded-full border-4 flex items-center justify-center font-bold text-xl transition-all duration-300 ${isLive ? 'anim-flip border-emerald-500 text-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.4)]' : 'border-slate-600 text-slate-400'}`} style={{ background: !isLive && face ? `${resultColor}1a` : 'transparent', borderColor: !isLive && face ? resultColor : undefined, color: !isLive && face ? resultColor : undefined }}>{isLive ? 'FLIPPING' : (face ? face.toUpperCase() : '?')}</div></div>;
  }

  if (game === 'dice') {
    const dots = result?.rawOutcome || 0;
    return <div className="graphic-stage"><svg className={`game-svg ${isLive ? 'anim-roll' : ''}`} viewBox="0 0 100 100"><rect x="10" y="10" width="80" height="80" rx="15" fill={isLive ? 'rgba(216,248,121,0.2)' : 'rgba(30,41,59,1)'} stroke={isLive ? 'var(--lime, #D8F879)' : '#475569'} strokeWidth="4" />{!isLive && dots > 0 && <>{(dots === 1 || dots === 3 || dots === 5) && <circle cx="50" cy="50" r="8" className="dice-dot" />}{[2, 3, 4, 5, 6].includes(dots) && <><circle cx="30" cy="30" r="8" className="dice-dot" /><circle cx="70" cy="70" r="8" className="dice-dot" /></>}{[4, 5, 6].includes(dots) && <><circle cx="30" cy="70" r="8" className="dice-dot" /><circle cx="70" cy="30" r="8" className="dice-dot" /></>}{dots === 6 && <><circle cx="30" cy="50" r="8" className="dice-dot" /><circle cx="70" cy="50" r="8" className="dice-dot" /></>}</>}{isLive && <circle cx="50" cy="50" r="20" fill="var(--lime, #D8F879)" opacity="0.5" />}</svg></div>;
  }

  if (game === 'highcard') {
    const color = result?.rawOutcome;
    return <div className="graphic-stage"><div className={`w-20 h-28 border-2 rounded-xl flex items-center justify-center text-4xl transition-all duration-300 ${isLive ? 'anim-flip border-purple-500 bg-purple-900/20' : 'bg-slate-800 border-slate-600'}`} style={{ borderColor: !isLive && color ? (color === 'red' ? '#ef4444' : '#334155') : undefined, background: !isLive && color ? 'white' : undefined, color: !isLive && color ? (color === 'red' ? '#ef4444' : '#000') : '#94a3b8' }}>{isLive ? <Spade size={32} /> : (color === 'red' ? '♥' : (color === 'black' ? '♠' : ''))}</div></div>;
  }

  return <div className="graphic-stage items-end pb-4 border-b-2 border-l-2 border-slate-700 w-4/5 mx-auto h-32 relative"><TrendingUp className={`absolute bottom-4 left-4 ${isLive ? 'text-orange-500 anim-pulse' : 'text-slate-600'}`} size={48} />{!isLive && result && <div className="absolute right-0 top-0 text-2xl font-bold" style={{ color: result.won ? 'var(--lime, #D8F879)' : '#ef4444' }}>{result.rawOutcome.toFixed(2)}x</div>}</div>;
};

export default function CoinFlipView({ isConnected, vaultBalance, isTransacting, onPlay }) {
  const [game, setGame] = useState('coinflip');
  const [betAmount, setBetAmount] = useState('0.1');
  const [choice, setChoice] = useState('heads');
  const [diceSide, setDiceSide] = useState('over');
  const [cardColor, setCardColor] = useState('red');
  const [crashTarget, setCrashTarget] = useState(2.37);
  const [result, setResult] = useState(null);
  const currentGame = games.find((item) => item.id === game);
  const amount = parseFloat(betAmount);

  const settle = async () => {
    if (!amount || amount <= 0 || amount > vaultBalance) return;
    setResult(null);
    const gameResult = await onPlay(amount, game);
    if (!gameResult.success) return;
    let won = false;
    let outcome = '';
    let rawOutcome = null;
    let multiplier = currentGame.multiplier;
    if (game === 'coinflip') {
      won = Math.random() > 0.5;
      rawOutcome = won ? choice : choice === 'heads' ? 'tails' : 'heads';
      outcome = rawOutcome.toUpperCase();
    } else if (game === 'dice') {
      const roll = Math.floor(Math.random() * 6) + 1;
      won = diceSide === 'over' ? roll >= 4 : roll <= 3;
      rawOutcome = roll;
      outcome = `rolled ${roll}`;
    } else if (game === 'highcard') {
      const drawnColor = Math.random() > 0.5 ? 'red' : 'black';
      won = drawnColor === cardColor;
      rawOutcome = drawnColor;
      outcome = `${drawnColor} card`;
    } else {
      const crashPoint = 1.05 + Math.random() * 3.5;
      won = crashPoint >= crashTarget;
      multiplier = crashTarget;
      rawOutcome = crashPoint;
      outcome = `peaked at ${crashPoint.toFixed(2)}x`;
    }
    const payout = amount * multiplier;
    setResult({ won, outcome, payout, rawOutcome });
    if (won) gameResult.payout(payout);
  };

  if (!isConnected) return <div className="empty-state"><div className="eyebrow">Game room offline</div><h2 className="empty-title">Connect to<br /><span style={{ color: 'var(--lime)' }}>play live.</span></h2></div>;

  return (
    <div>
      <GameStyles />
      <div className="game-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 8, marginBottom: 18 }}>
        {games.map(({ id, label, icon: Icon, multiplier }) => (
          <button key={id} onClick={() => { setGame(id); setResult(null); }} className={`game-tile ${game === id ? 'active' : ''}`} style={{ border: '1px solid var(--line)', background: game === id ? 'rgba(216,248,121,.1)' : 'rgba(16,28,34,.7)', color: game === id ? 'var(--lime)' : 'var(--muted)', borderRadius: 9, padding: '12px 8px', textAlign: 'left' }}>
            <Icon size={17} /><span style={{ display: 'block', fontSize: 11, fontWeight: 700, marginTop: 8 }}>{label}</span><small style={{ fontFamily: 'var(--font-geist-mono)' }}>{multiplier.toFixed(2)}x</small>
          </button>
        ))}
        <div style={{ border: '1px dashed var(--line)', borderRadius: 9, padding: 12, color: 'var(--muted)' }}><Gem size={17} /><span style={{ display: 'block', fontSize: 11, marginTop: 8 }}>More soon</span><small>In the works</small></div>
      </div>

      <div className="view-grid">
        <div className="surface view-panel">
          <div className="panel-kicker">Game room / {games.findIndex((item) => item.id === game) + 2}</div>
          <h2 className="panel-title">{currentGame.label}</h2>
          {game === 'coinflip' && <div><label className="panel-kicker">Choose your side</label><div className="game-choice"><button onClick={() => setChoice('heads')} className={`choice-button ${choice === 'heads' ? 'selected' : ''}`} style={{ borderColor: choice === 'heads' ? '#10b981' : undefined, color: choice === 'heads' ? '#10b981' : undefined }}>HEADS</button><button onClick={() => setChoice('tails')} className={`choice-button tails ${choice === 'tails' ? 'selected' : ''}`} style={{ borderColor: choice === 'tails' ? '#3b82f6' : undefined, color: choice === 'tails' ? '#3b82f6' : undefined }}>TAILS</button></div></div>}
          {game === 'dice' && <div><label className="panel-kicker">Pick a range</label><div className="game-choice"><button onClick={() => setDiceSide('over')} className={`choice-button ${diceSide === 'over' ? 'selected' : ''}`}>OVER 3.5</button><button onClick={() => setDiceSide('under')} className={`choice-button ${diceSide === 'under' ? 'selected' : ''}`}>UNDER 3.5</button></div></div>}
          {game === 'highcard' && <div><label className="panel-kicker">Pick a suit color</label><div className="game-choice"><button onClick={() => setCardColor('red')} className={`choice-button ${cardColor === 'red' ? 'selected' : ''}`} style={{ borderColor: cardColor === 'red' ? '#ef4444' : undefined, color: cardColor === 'red' ? '#ef4444' : undefined }}>RED</button><button onClick={() => setCardColor('black')} className={`choice-button ${cardColor === 'black' ? 'selected' : ''}`}>BLACK</button></div></div>}
          {game === 'crash' && <div><label className="panel-kicker">Cash out target</label><div className="game-choice" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>{[1.55, 2.37, 3.4].map((target) => <button key={target} onClick={() => setCrashTarget(target)} className={`choice-button ${crashTarget === target ? 'selected' : ''}`}>{target.toFixed(2)}x</button>)}</div></div>}
          <label className="panel-kicker" style={{ marginTop: 24 }}>Bet amount</label>
          <div className="input-wrap"><input type="number" value={betAmount} onChange={(event) => setBetAmount(event.target.value)} className="clean-input" min="0" step="0.01" /><div className="input-unit">ETH</div></div>
          <button onClick={settle} disabled={isTransacting || !amount || amount > vaultBalance} className="primary-button wide-button">{isTransacting ? <><Loader2 className="animate-spin" size={18} /> Settling...</> : `PLACE BET · ${currentGame.multiplier.toFixed(2)}x MAX`}</button>
          {amount > vaultBalance && <p className="error-note">Insufficient vault balance</p>}
        </div>

        <div className="surface result-panel">
          <GameGraphic game={game} isLive={isTransacting} result={result} />
          {isTransacting ? <div><p className="panel-kicker">Awaiting Oracle...</p></div> : result ? <div style={{ animation: 'fadeIn 0.3s ease-in' }}><h3 className="result-title" style={{ color: result.won ? 'var(--lime)' : 'var(--coral)' }}>{result.won ? 'YOU WON' : 'YOU LOST'}</h3><p className="result-subtitle">{result.outcome} · {result.won ? `+${result.payout.toFixed(3)} ETH` : `-${amount.toFixed(3)} ETH`}</p></div> : <div className="muted"><p className="panel-kicker">Place a bet to start the game.</p></div>}
        </div>
      </div>
    </div>
  );
}
