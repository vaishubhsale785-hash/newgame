/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { useUser } from '../hooks/useUser';
import { Coins, TrendingUp, Gift, User as UserIcon, Loader2, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';

export default function Home() {
  const { dbUser, loading, claimBonus } = useUser();
  const [claiming, setClaiming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleClaim = async () => {
    setClaiming(true);
    setMessage(null);
    const result = await claimBonus();
    if (result.success) {
      setMessage('Bonus claimed successfully!');
    } else {
      setMessage(result.error || 'Failed to claim bonus');
    }
    setClaiming(false);
    setTimeout(() => setMessage(null), 3000);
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
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em]">Welcome Back</p>
          <h1 className="text-2xl font-black tracking-tight text-neutral-800">
            {dbUser?.first_name || 'User'}
          </h1>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-white border border-neutral-200 flex items-center justify-center overflow-hidden shadow-sm">
          <UserIcon className="text-neutral-400" size={20} />
        </div>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[40px] bg-white border border-neutral-100 p-10 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)]"
      >
        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-2 text-neutral-400 font-black uppercase tracking-[0.2em] text-[10px]">
            <Coins size={14} className="text-blue-500" />
            Available Balance
          </div>
          <motion.div
            key={dbUser?.balance}
            initial={{ scale: 1.1, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="text-6xl font-black tracking-tighter text-neutral-800"
          >
            ₹{dbUser?.balance.toFixed(2) || '0.00'}
          </motion.div>
          
          <div className="flex gap-3">
            <button
              onClick={handleClaim}
              disabled={claiming}
              className="flex-1 bg-blue-600 text-white px-6 py-4 rounded-[24px] font-black text-xs uppercase tracking-widest hover:bg-blue-700 active:scale-95 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {claiming ? <Loader2 className="animate-spin" size={16} /> : <Gift size={16} />}
              Daily Bonus
            </button>
          </div>
          
          {message && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[10px] font-black text-blue-500 uppercase tracking-widest text-center"
            >
              {message}
            </motion.p>
          )}
        </div>
        <div className="absolute -right-12 -bottom-12 opacity-[0.03] rotate-12 text-neutral-800">
          <Coins size={240} strokeWidth={1} />
        </div>
      </motion.div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white border border-neutral-100 p-8 rounded-[32px] space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
            <TrendingUp size={24} />
          </div>
          <div className="space-y-1">
            <p className="text-[10px] text-neutral-400 font-black uppercase tracking-[0.15em]">Referrals</p>
            <p className="text-2xl font-black text-neutral-800">{dbUser?.referral_count || 0}</p>
          </div>
        </div>
        <div className="bg-white border border-neutral-100 p-8 rounded-[32px] space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
            <Gift size={24} />
          </div>
          <div className="space-y-1">
            <p className="text-[10px] text-neutral-400 font-black uppercase tracking-[0.15em]">Earnings</p>
            <p className="text-2xl font-black text-neutral-800">₹{((dbUser?.balance || 0) - (dbUser?.referral_count || 0) * 100.0).toFixed(2)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
