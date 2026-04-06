/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { NavLink } from 'react-router-dom';
import { Home, Users, Wallet } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

const navItems = [
  { path: '/', icon: Home, label: 'Dashboard' },
  { path: '/referrals', icon: Users, label: 'Referrals' },
  { path: '/withdraw', icon: Wallet, label: 'Withdraw' },
];

export default function Navbar() {
  return (
    <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-md bg-white/80 backdrop-blur-2xl border border-neutral-200 rounded-[32px] p-2 flex justify-between items-center z-50 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.1)]">
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center justify-center flex-1 py-3 transition-all duration-500 rounded-[24px] relative group',
              isActive
                ? 'text-blue-600'
                : 'text-neutral-400 hover:text-neutral-600'
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.div
                  layoutId="nav-active"
                  className="absolute inset-0 bg-blue-50 rounded-[24px] -z-10"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} className="transition-transform group-active:scale-90" />
              <span className="text-[9px] mt-1.5 font-black uppercase tracking-[0.15em]">
                {item.label}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
