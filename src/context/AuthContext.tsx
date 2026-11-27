import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { logout } from '../services/auth';
import { watchChats } from '../services/social';
import type { AppUser } from '../types';

interface AuthState {
  fbUser: User | null;
  user: AppUser | null;
  loading: boolean;
  unread: number;
}

const Ctx = createContext<AuthState>({ fbUser: null, user: null, loading: true, unread: 0 });

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let unsubDoc: (() => void) | undefined;
    let unsubChats: (() => void) | undefined;
    const unsub = onAuthStateChanged(auth(), (u) => {
      unsubDoc?.();
      unsubChats?.();
      setFbUser(u);
      if (!u) {
        setUser(null);
        setUnread(0);
        setLoading(false);
        return;
      }
      unsubDoc = onSnapshot(
        doc(db(), 'users', u.uid),
        (snap) => {
          const data = snap.data() as AppUser | undefined;
          if (data && data.active === false) {
            // kicked out live when an admin deactivates the account
            logout();
            return;
          }
          setUser(data ?? null);
          setLoading(false);
        },
        () => setLoading(false)
      );
      unsubChats = watchChats(u.uid, (chats) =>
        setUnread(chats.reduce((n, c) => n + (c.unread?.[u.uid] ?? 0), 0))
      );
    });
    return () => {
      unsub();
      unsubDoc?.();
      unsubChats?.();
    };
  }, []);

  return <Ctx.Provider value={{ fbUser, user, loading, unread }}>{children}</Ctx.Provider>;
};

export const useAuth = () => useContext(Ctx);
