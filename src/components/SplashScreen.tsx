/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Fingerprint, ShieldCheck } from 'lucide-react';

export default function SplashScreen({ onComplete, error }: { onComplete: () => void, error: string | null }) {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-white flex flex-col items-center justify-center p-6"
    >
      <div className="w-full max-w-xs bg-white rounded-[40px] p-8 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-neutral-100 flex flex-col items-center space-y-8">
        <div className="space-y-1 text-center">
          <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em]">Security Gateway</p>
        </div>

        <div className="relative">
          <div className="w-32 h-32 rounded-full bg-blue-50 flex items-center justify-center relative overflow-hidden">
            <motion.div
              initial={{ y: 0 }}
              animate={error ? { y: 0 } : { y: [0, 40, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className={`absolute inset-0 flex items-center justify-center ${error ? 'text-red-500/20' : 'text-blue-500/20'}`}
            >
              <Fingerprint size={80} strokeWidth={1} />
            </motion.div>
            <div className={`relative z-10 ${error ? 'text-red-600' : 'text-blue-600'}`}>
              <Fingerprint size={64} strokeWidth={1.5} />
            </div>
            {!error && (
              <motion.div
                animate={{ y: [-20, 80, -20] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute top-0 left-0 right-0 h-[2px] bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)] z-20"
              />
            )}
          </div>
        </div>

        <div className="text-center space-y-2">
          <h2 className={`text-2xl font-black tracking-tight ${error ? 'text-red-600' : 'text-neutral-800'}`}>
            {error ? 'Access Denied' : 'Analyzing Device'}
          </h2>
          <p className={`text-[10px] font-bold uppercase tracking-[0.15em] ${error ? 'text-red-500' : 'text-blue-500'}`}>
            {error || 'Validating Secure Token...'}
          </p>
        </div>

        {!error && (
          <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden relative">
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 3, ease: "easeInOut" }}
              onAnimationComplete={onComplete}
              className="absolute top-0 left-0 bottom-0 bg-blue-500 rounded-full"
            />
          </div>
        )}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-12 flex items-center gap-2 text-neutral-400"
      >
        <ShieldCheck size={16} />
        <span className="text-[10px] font-bold uppercase tracking-widest">Encrypted Connection</span>
      </motion.div>
    </motion.div>
  );
}
