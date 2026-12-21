'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAccount, useBalance } from 'wagmi';
import Navbar from '../components/Navbar';
import VaultView from '../components/VaultView';
import CoinFlipView from '../components/CoinFlipView';
import SportsView, { PROTOCOL_RAKE } from '../components/SportsView';

export default function Home() {
  const [activeTab, setActiveTab] = useState('vault');
  
  // 1. Real Web3 State via Wagmi
  const { address, isConnected } = useAccount();
  const { data: balanceData } = useBalance({
    address: address,
  });

  // Convert raw BigInt balance to a readable float
const realEthBalance = 100.0; // Hardcoded whale balance for UI testing
  // 2. Mock Contract State (To be replaced in Phase 5)
  const [vaultBalance, setVaultBalance] = useState(0);
  const [isTransacting, setIsTransacting] = useState(false);
  const [pendingBets, setPendingBets] = useState([]);
  const betTimers = useRef([]);
  const sportsPools = useRef(new Map());

  // Simulated Contract Actions
  const deposit = (amount) => {
    if (amount <= 0 || amount > realEthBalance) return;
    setIsTransacting(true);
    setTimeout(() => {
      // We can't deduct real ETH yet without a contract, so we just simulate the vault increasing
      setVaultBalance(prev => prev + amount);
      setIsTransacting(false);
    }, 1500);
  };

  const withdraw = (amount) => {
    if (amount <= 0 || amount > vaultBalance) return;
    setIsTransacting(true);
    setTimeout(() => {
      setVaultBalance(prev => prev - amount);
      setIsTransacting(false);
    }, 1500);
  };

  const playGame = async (amount) => {
     if (amount > vaultBalance) return { success: false };
     setIsTransacting(true);
     
     return new Promise((resolve) => {
         setTimeout(() => {
             setVaultBalance(prev => prev - amount);
             setIsTransacting(false);
             resolve({ 
                 success: true, 
                 payout: (winAmount) => setVaultBalance(prev => prev + winAmount) 
             });
         }, 1500);
     });
  }

  const placeSportsBet = (matchId, selection, odds, amount, matchDetails) => {
    if (amount <= 0 || amount > vaultBalance) return;

    const betId = `${matchId}-${Date.now()}`;
    const selectionLabel = selection === 'home' ? 'Home win' : selection === 'draw' ? 'Draw' : 'Away win';
    sportsPools.current.set(matchId, matchDetails);

    setVaultBalance((previous) => previous - amount);
    setPendingBets((previous) => [...previous, {
      id: betId,
      matchId,
      homeTeam: matchDetails.home_team,
      awayTeam: matchDetails.away_team,
      selectionLabel,
      odds,
      amount,
      status: 'pending',
    }]);

    const timer = setTimeout(() => {
      const outcomes = ['home', 'draw', 'away'];
      const finalMatch = sportsPools.current.get(matchId) || matchDetails;
      const pools = outcomes.map((outcome) => finalMatch[`${outcome}Pool`]);
      const totalPool = pools.reduce((total, pool) => total + pool, 0);
      let randomWeight = Math.random() * totalPool;
      let outcome = outcomes[outcomes.length - 1];
      outcomes.some((candidate, index) => {
        randomWeight -= pools[index];
        if (randomWeight <= 0) {
          outcome = candidate;
          return true;
        }
        return false;
      });
      const won = outcome === selection;

      setPendingBets((previous) => previous.map((bet) => bet.id === betId ? { ...bet, status: won ? 'won' : 'lost' } : bet));
      if (won) {
        const winningPool = finalMatch[`${outcome}Pool`];
        const payout = amount * ((totalPool * (1 - PROTOCOL_RAKE)) / winningPool);
        setVaultBalance((previous) => previous + payout);
      }
    }, 9000);
    betTimers.current.push(timer);
  };

  useEffect(() => () => betTimers.current.forEach((timer) => clearTimeout(timer)), []);

  // Next.js Hydration Fix
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <div className="app-shell min-h-screen bg-slate-950 text-slate-200">
      <Navbar />
      
      <main className="container-wide mx-auto px-4 py-8">
        <div className="hero-layout flex justify-between items-center mb-12">
          <div>
            <div className="text-emerald-500 font-mono text-sm mb-2">Protocol / 01 · Live testnet</div>
            <h1 className="text-4xl md:text-6xl font-bold mb-4">Make your<br /><span className="text-slate-400">own odds.</span></h1>
            <p className="text-slate-400 max-w-md">A transparent on-chain betting terminal. Fund your vault, pick a side, and let the contract settle the outcome.</p>
          </div>
          <div className="hidden md:flex flex-col items-end border border-slate-800 bg-slate-900/50 p-4 rounded-xl">
            <div className="text-xs text-slate-400 flex items-center gap-2 mb-2"><span>Network status</span><span className="text-emerald-500">● Sepolia</span></div>
            <div className="text-2xl font-bold">Wagmi <small className="text-slate-500 text-sm">connected</small></div>
          </div>
        </div>

        {isConnected && (
            <div className="flex gap-2 mb-8 bg-slate-900 p-1 rounded-lg w-fit border border-slate-800">
                <button 
                  onClick={() => setActiveTab('vault')}
                  className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${activeTab === 'vault' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  Capital vault
                </button>
                <button 
                  onClick={() => setActiveTab('coinflip')}
                  className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${activeTab === 'coinflip' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  Instant games
                </button>
                <button 
                  onClick={() => setActiveTab('sports')}
                  className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${activeTab === 'sports' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  Sports prediction
                </button>
            </div>
        )}

        {!isConnected ? (
            <div className="text-center py-20 border border-slate-800 rounded-2xl bg-slate-900/30">
              <div className="text-emerald-500 font-mono text-sm mb-4">Your wallet is the key</div>
              <h2 className="text-3xl font-bold mb-4">Step into the<br /><span className="text-emerald-500">liquidity layer.</span></h2>
              <p className="text-slate-400 max-w-sm mx-auto">Connect a Web3 wallet via RainbowKit above to access your private vault.</p>
            </div>
        ) : (
            <div className="workspace">
                {activeTab === 'vault' && (
                    <VaultView 
                        isConnected={isConnected}
                        ethBalance={realEthBalance}
                        vaultBalance={vaultBalance}
                        isTransacting={isTransacting}
                        onDeposit={deposit}
                        onWithdraw={withdraw}
                    />
                )}
                {activeTab === 'coinflip' && (
                    <CoinFlipView 
                        isConnected={isConnected}
                        vaultBalance={vaultBalance}
                        isTransacting={isTransacting}
                        onPlay={playGame}
                    />
                )}
                  {activeTab === 'sports' && (
                    <SportsView
                      isConnected={isConnected}
                      vaultBalance={vaultBalance}
                      isTransacting={isTransacting}
                      pendingBets={pendingBets}
                      onPlaceBet={placeSportsBet}
                    />
                  )}
            </div>
        )}
      </main>
    </div>
  );
}
