/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import db from './src/lib/db.js';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // User Registration/Login
  app.post('/api/user', (req, res) => {
    const { uid, username, first_name, last_name, referredBy } = req.body;
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    
    if (!uid) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    let user = db.prepare('SELECT * FROM users WHERE uid = ?').get(uid) as any;

    if (!user) {
      // Check if IP already registered
      const existingIp = db.prepare('SELECT * FROM users WHERE ip_address = ?').get(ip) as any;
      if (existingIp) {
        return res.status(403).json({ error: 'Multiple accounts from the same device are not allowed.' });
      }

      const now = Date.now();
      db.prepare(`
        INSERT INTO users (uid, username, first_name, last_name, referred_by, ip_address, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(uid, username, first_name, last_name, referredBy || null, ip, now);

      // Handle referral bonus if referredBy exists
      if (referredBy && referredBy !== uid) {
        const referrer = db.prepare('SELECT * FROM users WHERE uid = ?').get(referredBy) as any;
        if (referrer) {
          db.prepare('UPDATE users SET balance = balance + 100.0, referral_count = referral_count + 1 WHERE uid = ?').run(referredBy);
          db.prepare('INSERT INTO referrals (referrer_id, referred_id, timestamp) VALUES (?, ?, ?)').run(referredBy, uid, now);
        }
      }

      user = db.prepare('SELECT * FROM users WHERE uid = ?').get(uid) as any;
    }

    res.json(user);
  });

  // Daily Bonus
  app.post('/api/bonus', (req, res) => {
    const { uid } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE uid = ?').get(uid) as any;

    if (!user) return res.status(404).json({ error: 'User not found' });

    const now = Date.now();
    const lastClaim = user.last_bonus_claim || 0;
    const oneDay = 24 * 60 * 60 * 1000;

    if (now - lastClaim < oneDay) {
      return res.status(400).json({ error: 'Bonus already claimed today' });
    }

    db.prepare('UPDATE users SET balance = balance + 50.0, last_bonus_claim = ? WHERE uid = ?').run(now, uid);
    const updatedUser = db.prepare('SELECT balance FROM users WHERE uid = ?').get(uid) as any;
    res.json({ success: true, newBalance: updatedUser.balance });
  });

  // Withdrawals
  app.post('/api/withdraw', (req, res) => {
    const { uid, amount, walletAddress } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE uid = ?').get(uid) as any;

    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.balance < amount) return res.status(400).json({ error: 'Insufficient balance' });

    const withdrawalId = uuidv4();
    const now = Date.now();

    // Deduct balance FIRST to prevent race conditions
    db.prepare('UPDATE users SET balance = balance - ? WHERE uid = ?').run(amount, uid);

    db.prepare(`
      INSERT INTO withdrawals (id, user_id, amount, status, wallet_address, created_at)
      VALUES (?, ?, ?, 'pending', ?, ?)
    `).run(withdrawalId, uid, amount, walletAddress, now);

    res.json({ success: true, withdrawalId });
  });

  // Referral History
  app.get('/api/referrals/:uid', (req, res) => {
    const { uid } = req.params;
    const referrals = db.prepare(`
      SELECT r.*, u.first_name, u.last_name, u.username
      FROM referrals r
      JOIN users u ON r.referred_id = u.uid
      WHERE r.referrer_id = ?
      ORDER BY r.timestamp DESC
    `).all(uid);
    res.json(referrals);
  });

  // Withdrawal History
  app.get('/api/withdrawals/:uid', (req, res) => {
    const { uid } = req.params;
    const withdrawals = db.prepare('SELECT * FROM withdrawals WHERE user_id = ? ORDER BY created_at DESC').all(uid);
    res.json(withdrawals);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
