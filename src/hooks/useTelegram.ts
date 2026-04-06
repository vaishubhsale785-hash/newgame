/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';

declare global {
  interface Window {
    Telegram: any;
  }
}

export function useTelegram() {
  const [tg, setTg] = useState<any>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const webApp = window.Telegram.WebApp;
      webApp.ready();
      webApp.expand();
      setTg(webApp);
      setUser(webApp.initDataUnsafe?.user || {
        id: 12345678,
        first_name: 'Demo',
        last_name: 'User',
        username: 'demouser',
        photo_url: 'https://picsum.photos/seed/user/200/200'
      });
    } else {
      // Mock for browser development
      setUser({
        id: 12345678,
        first_name: 'Demo',
        last_name: 'User',
        username: 'demouser',
        photo_url: 'https://picsum.photos/seed/user/200/200'
      });
    }
  }, []);

  const onClose = () => {
    tg?.close();
  };

  const onToggleButton = () => {
    if (tg?.MainButton.isVisible) {
      tg?.MainButton.hide();
    } else {
      tg?.MainButton.show();
    }
  };

  return {
    onClose,
    onToggleButton,
    tg,
    user,
    queryId: tg?.initDataUnsafe?.query_id,
  };
}
