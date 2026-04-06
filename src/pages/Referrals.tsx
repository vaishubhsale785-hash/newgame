/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useUser } from '../hooks/useUser';
import { Users, Copy, Share2, Loader2, Award, Calendar } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Referrals() {
  const { dbUser, loading } = useUser();
  const [referrals, setReferrals] = useState<any[]>([]);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (dbUser?.uid) {
      setFetching(true);
      fetch(`/api/referrals/${dbUser.uid}`)
        .then(res => res.json())
        .then(data => setReferrals(data))
        .finally(() => setFetching(false));
    }
  }, [dbUser?.uid]);

  const referralLink = `https://t.me/your_bot_name?start=${dbUser?.uid}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    alert('Referral link copied!');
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
        <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em]">Affiliate Program</p>
        <h1 className="text-2xl font-black tracking-tight text-neutral-800">Invite & Earn</h1>
      </header>

      <div className="bg-white border border-neutral-100 rounded-[40px] p-10 space-y-8 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-center w-20 h-20 rounded-[24px] bg-blue-50 text-blue-600 mx-auto">
          <Users size={40} />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-neutral-50 border border-neutral-100 p-6 rounded-[24px] text-center space-y-1">
            <p className="text-[10px] text-neutral-400 font-black uppercase tracking-[0.15em]">Total Earned</p>
            <p className="text-xl font-black text-blue-600">₹{(referrals.length * 100.0).toFixed(2)}</p>
          </div>
          <div className="bg-neutral-50 border border-neutral-100 p-6 rounded-[24px] text-center space-y-1">
            <p className="text-[10px] text-neutral-400 font-black uppercase tracking-[0.15em]">First Referral</p>
            <p className="text-xl font-black text-neutral-800">
              {referrals.length > 0 
                ? new Date(referrals[referrals.length - 1].timestamp).toLocaleDateString() 
                : 'N/A'}
            </p>
          </div>
        </div>

        <div className="text-center space-y-3">
          <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em]">Your Referral Link</p>
          <div className="bg-neutral-50 border border-neutral-100 rounded-[24px] p-5 flex items-center justify-between gap-4">
            <span className="text-[10px] font-mono text-neutral-500 truncate">
              {referralLink}
            </span>
            <button onClick={copyToClipboard} className="text-blue-600 hover:text-blue-700 transition-colors">
              <Copy size={18} />
            </button>
          </div>
        </div>
        <button className="w-full bg-blue-600 text-white py-5 rounded-[24px] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl shadow-blue-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
          <Share2 size={20} />
          Invite Friends
        </button>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-lg font-black text-neutral-800">Recent Referrals</h2>
          <Award size={18} className="text-neutral-400" />
        </div>
        <div className="space-y-4">
          {fetching ? (
            <div className="flex justify-center py-8">
              <Loader2 className="animate-spin text-neutral-400" size={24} />
            </div>
          ) : referrals.length > 0 ? (
            referrals.map((ref) => (
              <div key={ref.id} className="bg-white border border-neutral-100 p-5 rounded-[24px] flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-black text-xs">
                    {ref.username?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-black text-sm text-neutral-800">{ref.username || 'Anonymous'}</p>
                    <div className="flex items-center gap-1 text-neutral-400">
                      <Calendar size={10} />
                      <p className="text-[10px] font-bold uppercase tracking-widest">{new Date(ref.timestamp).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
                <div className="text-blue-600 font-black text-sm">
                  +₹100.00
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-white border border-neutral-100 rounded-[32px] space-y-2">
              <p className="text-sm font-black text-neutral-800">No referrals yet</p>
              <p className="text-xs text-neutral-400">Share your link to start earning.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
