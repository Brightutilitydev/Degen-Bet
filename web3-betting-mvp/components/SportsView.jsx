import React, { useEffect, useState } from 'react';
import { Clock3, Loader2, RefreshCw, Shield, Trophy } from 'lucide-react';

const selections = [
  { id: 'home', label: 'Home' },
  { id: 'draw', label: 'Draw' },
  { id: 'away', label: 'Away' },
];

const statusStyles = {
  pending: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  won: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  lost: 'border-rose-400/30 bg-rose-400/10 text-rose-300',
};

export const PROTOCOL_RAKE = 0.05;

export function calculateMultiplier(match, outcome) {
  const pools = [match.homePool, match.drawPool, match.awayPool];
  const totalPool = pools.reduce((total, pool) => total + pool, 0);
  const outcomePool = match[`${outcome}Pool`];
  return outcomePool > 0 ? (totalPool * (1 - PROTOCOL_RAKE)) / outcomePool : 0;
}

const seededPools = (match) => ({
  ...match,
  homePool: Number((10 + Math.random() * 40).toFixed(4)),
  drawPool: Number((10 + Math.random() * 40).toFixed(4)),
  awayPool: Number((10 + Math.random() * 40).toFixed(4)),
});

export default function SportsView({
  isConnected,
  vaultBalance,
  isTransacting,
  pendingBets,
  onPlaceBet,
}) {
  const [matches, setMatches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedMatchId, setSelectedMatchId] = useState('');
  const [selection, setSelection] = useState('home');
  const [wager, setWager] = useState('0.05');
  const selectedMatch = matches.find((match) => match.id === selectedMatchId);
  const amount = Number.parseFloat(wager);
  const odds = selectedMatch ? calculateMultiplier(selectedMatch, selection) : 0;
  const potentialPayout = amount > 0 ? amount * odds : 0;

  const loadMatches = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch('/api/matches');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load matches.');
      const matchesWithPools = data.map(seededPools);
      setMatches(matchesWithPools);
      setSelectedMatchId((currentId) => currentId || matchesWithPools[0]?.id || '');
    } catch (fetchError) {
      setError(fetchError.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMatches();
  }, []);

  const submitBet = () => {
    if (!selectedMatch || !Number.isFinite(odds) || !Number.isFinite(amount) || amount <= 0 || amount > vaultBalance) return;
    const poolKey = `${selection}Pool`;
    const finalMatch = {
      ...selectedMatch,
      [poolKey]: selectedMatch[poolKey] + amount,
    };
    setMatches((currentMatches) => currentMatches.map((match) => match.id === selectedMatch.id ? finalMatch : match));
    onPlaceBet(selectedMatch.id, selection, odds, amount, finalMatch);
  };

  if (!isConnected) {
    return (
      <div className="empty-state">
        <div className="eyebrow">Sports desk offline</div>
        <h2 className="empty-title">Connect to<br /><span style={{ color: 'var(--lime)' }}>pick a winner.</span></h2>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {isLoading && <div className="surface view-panel flex min-h-56 items-center justify-center gap-3 text-sm text-slate-400"><Loader2 className="animate-spin text-emerald-400" size={20} /> Loading live fixtures...</div>}
      {error && <div className="surface view-panel flex min-h-56 flex-col items-center justify-center gap-4 text-center"><p className="text-sm text-rose-300">{error}</p><button type="button" onClick={loadMatches} className="secondary-button"><RefreshCw size={16} /> Try again</button></div>}
      {!isLoading && !error && matches.length === 0 && <div className="surface view-panel min-h-56 text-center text-sm text-slate-500">No upcoming Premier League fixtures are available right now.</div>}
      {!isLoading && !error && selectedMatch && (
      <div className="view-grid">
        <div className="surface view-panel">
          <div className="panel-kicker">Match board / 03</div>
          <h2 className="panel-title">Football predictions</h2>
          <div className="grid gap-3">
            {matches.map((match) => (
              <button
                key={match.id}
                type="button"
                onClick={() => { setSelectedMatchId(match.id); setSelection('home'); }}
                className={`w-full rounded-lg border p-4 text-left transition-colors ${selectedMatchId === match.id ? 'border-emerald-400/60 bg-emerald-400/[0.08]' : 'border-slate-700 bg-slate-950/40 hover:border-slate-500'}`}
              >
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Premier League</span>
                  <span className="flex items-center gap-1 text-xs text-slate-500"><Clock3 size={13} />{new Date(match.commence_time).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                </div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-100">
                  <span>{match.home_team}</span><span className="text-xs font-normal text-slate-500">vs</span><span>{match.away_team}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="surface view-panel">
          <div className="panel-kicker">Selected fixture</div>
          <h2 className="panel-title">{selectedMatch.home_team} <span className="text-slate-500">vs</span> {selectedMatch.away_team}</h2>
          <div className="mb-5 grid grid-cols-3 gap-2">
            {selections.map((item) => (
              <button key={item.id} type="button" onClick={() => setSelection(item.id)} className={`rounded-lg border px-2 py-3 text-center text-xs font-bold uppercase tracking-wide transition-colors ${selection === item.id ? 'border-emerald-400 bg-emerald-400/10 text-emerald-300' : 'border-slate-700 bg-slate-950/40 text-slate-400 hover:border-slate-500'}`}>
                <span className="block">{item.label}</span><span className="mt-1 block font-mono text-sm">{calculateMultiplier(selectedMatch, item.id).toFixed(2)}x</span>
              </button>
            ))}
          </div>
          <label className="panel-kicker">ETH wager</label>
          <div className="input-wrap mt-2"><input type="number" value={wager} onChange={(event) => setWager(event.target.value)} className="clean-input" min="0" step="0.01" placeholder="0.00" /><div className="input-unit">ETH</div></div>
          <div className="mb-4 flex items-center justify-between border-y border-slate-800 py-3 text-sm"><span className="text-slate-400">Potential payout</span><strong className="font-mono text-emerald-400">{potentialPayout.toFixed(4)} ETH</strong></div>
          <button type="button" onClick={submitBet} disabled={isTransacting || !selectedMatch || odds <= 0 || !Number.isFinite(amount) || amount <= 0 || amount > vaultBalance} className="primary-button wide-button">
            {isTransacting ? <><Loader2 className="animate-spin" size={18} /> Processing...</> : <><Trophy size={18} /> Place prediction</>}
          </button>
          {amount > vaultBalance && <p className="error-note">Insufficient vault balance</p>}
        </div>
      </div>
      )}

      <div className="surface view-panel">
        <div className="mb-5 flex items-center justify-between gap-3"><div><div className="panel-kicker">Settlement queue</div><h2 className="panel-title mb-0">Pending bet slip</h2></div><Shield className="text-emerald-400" size={22} /></div>
        {pendingBets.length === 0 ? <p className="text-sm text-slate-500">Your active predictions will appear here.</p> : <div className="grid gap-3">{pendingBets.map((bet) => <div key={bet.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3 text-sm"><div><strong className="text-slate-100">{bet.homeTeam} vs {bet.awayTeam}</strong><p className="mt-1 text-xs text-slate-500">{bet.selectionLabel} · {bet.amount.toFixed(4)} ETH at {bet.odds.toFixed(2)}x</p></div><span className={`rounded-full border px-3 py-1 text-xs font-bold uppercase ${statusStyles[bet.status]}`}>{bet.status}</span></div>)}</div>}
      </div>
    </div>
  );
}