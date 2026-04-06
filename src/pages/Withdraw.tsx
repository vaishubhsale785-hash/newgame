/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { useUser } from '../hooks/useUser';
import { Wallet, ArrowUpRight, History, Loader2, AlertCircle, X, CreditCard } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Withdraw() {
  const { dbUser, loading, withdraw } = useUser();
  const [amount, setAmount] = useState('');
  const [upiId, setUpiId] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [fetching, setFetching] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (dbUser?.uid) {
      setFetching(true);
      fetch(`/api/withdrawals/${dbUser.uid}`)
        .then(res => res.json())
        .then(data => setHistory(data))
        .finally(() => setFetching(false));
    }
  }, [dbUser?.uid]);

  const handleConfirmWithdraw = async () => {
    setShowConfirm(false);
    setWithdrawing(true);
    setMessage(null);
    const details = `UPI: ${upiId}`;
    const result = await withdraw(parseFloat(amount), details);
    if (result.success) {
      setMessage('Withdrawal request submitted!');
      setAmount('');
      setUpiId('');
      // Refresh history
      fetch(`/api/withdrawals/${dbUser!.uid}`)
        .then(res => res.json())
        .then(data => setHistory(data));
    } else {
      setMessage(result.error || 'Failed to submit withdrawal');
    }
    setWithdrawing(false);
    setTimeout(() => setMessage(null), 3000);
  };

  const handleWithdrawClick = () => {
    if (!amount || !upiId) {
      setMessage('Please fill in all fields');
      return;
    }
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount < 500) {
      setMessage('Minimum withdrawal is ₹500');
      return;
    }
    if (numAmount > (dbUser?.balance || 0)) {
      setMessage('Insufficient balance');
      return;
    }
    setShowConfirm(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin text-blue-500" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <header className="space-y-1">
        <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em]">Payout Center</p>
        <h1 className="text-2xl font-black tracking-tight text-neutral-800">Withdraw Funds</h1>
      </header>

      <div className="bg-white border border-neutral-100 rounded-[40px] p-10 space-y-8 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] text-neutral-400 font-black uppercase tracking-[0.15em]">Available Balance</p>
            <p className="text-4xl font-black tracking-tight text-blue-600">
              ₹{dbUser?.balance.toFixed(2) || '0.00'}
            </p>
          </div>
          <div className="w-16 h-16 rounded-[24px] bg-blue-50 flex items-center justify-center text-blue-600">
            <Wallet size={32} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.15em] px-2">Amount (Min ₹500)</label>
            <input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-neutral-50 border border-neutral-100 rounded-[24px] p-5 text-xl font-black text-neutral-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all outline-none"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.15em] px-2">UPI ID</label>
            <div className="relative">
              <input
                type="text"
                placeholder="example@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-100 rounded-[24px] p-5 pl-14 text-sm font-black text-neutral-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 transition-all outline-none"
              />
              <CreditCard className="absolute left-5 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
            </div>
          </div>
        </div>

        <button
          onClick={handleWithdrawClick}
          disabled={withdrawing}
          className="w-full bg-blue-600 text-white py-5 rounded-[24px] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl shadow-blue-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
        >
          {withdrawing ? <Loader2 className="animate-spin" size={20} /> : <ArrowUpRight size={20} />}
          Withdraw Now
        </button>
        {message && (
          <p className="text-center text-[10px] font-black text-blue-500 uppercase tracking-widest">{message}</p>
        )}
      </div>

      <AnimatePresence>
        {showConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-neutral-900/40 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-xs bg-white border border-neutral-100 rounded-[40px] p-8 space-y-8 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-[16px] bg-blue-50 flex items-center justify-center text-blue-600">
                  <AlertCircle size={28} />
                </div>
                <button onClick={() => setShowConfirm(false)} className="text-neutral-400 hover:text-neutral-600 transition-colors">
                  <X size={24} />
                </button>
              </div>
              <div className="space-y-2 text-center">
                <h3 className="text-xl font-black text-neutral-800 tracking-tight">Confirm Payout</h3>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  Are you sure you want to withdraw <span className="text-blue-600 font-black">₹{amount}</span> to your <span className="text-neutral-800 font-black">UPI ID</span>?
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 bg-neutral-50 text-neutral-400 py-4 rounded-[20px] font-black text-[10px] uppercase tracking-widest hover:bg-neutral-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmWithdraw}
                  className="flex-1 bg-blue-600 text-white py-4 rounded-[20px] font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-lg font-black text-neutral-800">Payout History</h2>
          <History size={18} className="text-neutral-400" />
        </div>
        <div className="space-y-4">
          {fetching ? (
            <div className="flex justify-center py-8">
              <Loader2 className="animate-spin text-neutral-400" size={24} />
            </div>
          ) : history.length > 0 ? (
            history.map((item) => (
              <div key={item.id} className="bg-white border border-neutral-100 p-5 rounded-[24px] flex items-center justify-between shadow-sm">
                <div className="space-y-1">
                  <p className="font-black text-sm text-neutral-800">₹{item.amount.toFixed(2)}</p>
                  <p className="text-[10px] font-bold text-neutral-400 truncate max-w-[150px] uppercase tracking-widest">{item.wallet_address}</p>
                </div>
                <div className={cn(
                  "text-[9px] font-black uppercase tracking-[0.15em] px-3 py-1.5 rounded-full",
                  item.status === 'pending' ? "bg-yellow-50 text-yellow-600" :
                  item.status === 'completed' ? "bg-green-50 text-green-600" :
                  "bg-red-50 text-red-600"
                )}>
                  {item.status}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-white border border-neutral-100 rounded-[32px] space-y-2">
              <p className="text-sm font-black text-neutral-800">No payouts yet</p>
              <p className="text-xs text-neutral-400">Your transaction history will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
