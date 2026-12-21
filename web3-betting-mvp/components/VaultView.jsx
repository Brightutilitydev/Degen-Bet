import React, { useState } from 'react';
import { ArrowRightLeft, Loader2 } from 'lucide-react';

export default function VaultView({ 
  isConnected, 
  ethBalance, 
  vaultBalance, 
  isTransacting, 
  onDeposit, 
  onWithdraw 
}) {
  const [action, setAction] = useState('deposit');
  const [amount, setAmount] = useState('');

  const handleTransaction = () => {
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) return;
    if (action === 'deposit') onDeposit(val);
    else onWithdraw(val);
    setAmount('');
  };

  if (!isConnected) return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <Coins size={64} className="text-slate-700 mb-6" />
      <h2 className="text-2xl font-bold text-white mb-2">Wallet Not Connected</h2>
      <p className="text-slate-400 max-w-md">Please connect your mock wallet to view the vault.</p>
    </div>
  );

  return (
    <div className="view-grid">
      <div className="surface view-panel">
      <div className="panel-kicker">Capital management / 01</div>
      <h2 className="panel-title">Smart contract vault</h2>
      
      <div className="stat-grid">
        <div className="stat-box"><span>Wallet balance</span><strong>{ethBalance.toFixed(4)} <small>ETH</small></strong>
        </div>
        <div className="stat-box highlight"><span>Available to bet</span><strong>{vaultBalance.toFixed(4)} <small>ETH</small></strong>
        </div>
      </div>

      <div className="mode-switch">
        <button 
          onClick={() => setAction('deposit')}
          className={action === 'deposit' ? 'active' : ''}
        >
          Deposit
        </button>
        <button 
          onClick={() => setAction('withdraw')}
          className={action === 'withdraw' ? 'active' : ''}
        >
          Withdraw
        </button>
      </div>

      <div>
        <div className="input-wrap">
          <input 
            type="number" 
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="clean-input"
          />
          <div className="input-unit">ETH</div>
        </div>
        
        <button 
          onClick={handleTransaction}
          disabled={isTransacting || !amount || parseFloat(amount) <= 0}
          className="primary-button wide-button"
        >
          {isTransacting ? (
            <><Loader2 className="animate-spin" size={20} /> Processing...</>
          ) : (
            <><ArrowRightLeft size={18} /> {action === 'deposit' ? 'Deposit to vault' : 'Withdraw to wallet'}</>
          )}
        </button>
      </div>
      </div>
      <div className="surface side-note">
        <div><div className="panel-kicker">How it works</div><h3>Your balance, your rules.</h3><p>Funds in the vault are ready for instant settlement. Every win returns your stake plus the payout directly to this balance.</p></div>
        <ul className="side-list"><li><span>Network</span><b>Ethereum testnet</b></li><li><span>Settlement</span><b>Instant</b></li><li><span>Protocol fee</span><b>0.00%</b></li></ul>
      </div>
    </div>
  );
}