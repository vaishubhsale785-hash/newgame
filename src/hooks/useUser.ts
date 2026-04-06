/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { useTelegram } from './useTelegram';
import { User } from '../types';

export function useUser() {
  const { user: tgUser } = useTelegram();
  const [dbUser, setDbUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = useCallback(async () => {
    if (!tgUser?.id) return;

    try {
      const urlParams = new URLSearchParams(window.location.search);
      const referredBy = urlParams.get('start');

      const response = await fetch('/api/user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: tgUser.id.toString(),
          username: tgUser.username,
          first_name: tgUser.first_name,
          last_name: tgUser.last_name,
          referredBy: referredBy,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch user');
      }
      const data = await response.json();
      setDbUser(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [tgUser]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const claimBonus = async () => {
    if (!dbUser) return;
    try {
      const response = await fetch('/api/bonus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: dbUser.uid }),
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      await fetchUser();
      return { success: true };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  const withdraw = async (amount: number, walletAddress: string) => {
    if (!dbUser) return;
    try {
      const response = await fetch('/api/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid: dbUser.uid, amount, walletAddress }),
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      await fetchUser();
      return { success: true };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  return { dbUser, loading, error, claimBonus, withdraw, refreshUser: fetchUser };
}
