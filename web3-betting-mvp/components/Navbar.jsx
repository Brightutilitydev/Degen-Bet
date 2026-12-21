'use client';

import React from 'react';
import { Trophy } from 'lucide-react';
import { ConnectButton } from '@rainbow-me/rainbowkit';

export default function Navbar() {
  return (
    <nav className="topbar">
      <div className="container-wide topbar-inner" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="brand" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div className="brand-mark bg-emerald-500 p-2 rounded-lg text-slate-900">
            <Trophy size={18} />
          </div>
          <span className="text-xl font-bold text-white">
            DegenBet <em className="text-emerald-500 not-italic">01</em>
          </span>
        </div>
        
        <div>
          {/* RainbowKit handles the entire connection UI! */}
          <ConnectButton showBalance={false} chainStatus="icon" />
        </div>
      </div>
    </nav>
  );
}
