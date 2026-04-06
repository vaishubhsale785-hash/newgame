/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useTelegram } from './hooks/useTelegram';
import Home from './pages/Home';
import Referrals from './pages/Referrals';
import Withdraw from './pages/Withdraw';
import Navbar from './components/Navbar';
import SplashScreen from './components/SplashScreen';
import { AnimatePresence } from 'motion/react';
import { useUser } from './hooks/useUser';

export default function App() {
  const { tg } = useTelegram();
  const { error: registrationError } = useUser();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    if (tg) {
      tg.ready();
    }
  }, [tg]);

  return (
    <Router>
      <AnimatePresence>
        {showSplash && (
          <SplashScreen 
            onComplete={() => setShowSplash(false)} 
            error={registrationError}
          />
        )}
      </AnimatePresence>
      
      <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans selection:bg-blue-500/10">
        <main className="pb-32 max-w-md mx-auto px-6 pt-10">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/referrals" element={<Referrals />} />
            <Route path="/withdraw" element={<Withdraw />} />
          </Routes>
        </main>
        {!showSplash && <Navbar />}
      </div>
    </Router>
  );
}
