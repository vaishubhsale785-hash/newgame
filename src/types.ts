/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  uid: string; // Telegram User ID
  username: string;
  firstName?: string;
  lastName?: string;
  balance: number;
  referredBy?: string;
  referralCount: number;
  createdAt: number;
}

export interface Referral {
  referrerId: string;
  referredId: string;
  timestamp: number;
}

export interface Withdrawal {
  id: string;
  userId: string;
  amount: number;
  status: 'pending' | 'completed' | 'rejected';
  createdAt: number;
}
