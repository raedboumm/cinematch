import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonList, IonPage, IonTitle, IonToolbar } from '@ionic/react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { watchChats } from '../services/social';
import Reveal from '../components/Reveal';
import { Avatar, EmptyState } from '../components/Bits';
import type { Chat } from '../types';

export const timeAgo = (ts: number, lang: string) => {
  const d = new Date(ts);
  const sameDay = d.toDateString() === new Date().toDateString();
  return sameDay ? d.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString(lang, { day: 'numeric', month: 'short' });
};

const Chats: React.FC = () => {
  const { t, lang } = useSettings();
  const { user } = useAuth();
  const history = useHistory();
  const [chats, setChats] = useState<Chat[]>([]);

  useEffect(() => (user ? watchChats(user.uid, setChats) : undefined), [user?.uid]);

  return (
    <IonPage>
      <IonHeader className="ion-no-border glass-header">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/matches" text="" />
          </IonButtons>
          <IonTitle>{t('chats')}</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        {!chats.length ? (
          <EmptyState emoji="💬" title={t('chatEmpty')} sub={t('chatEmptySub')}>
            <IonButton className="btn-glow" routerLink="/tabs/matches">
              {t('matches')}
            </IonButton>
          </EmptyState>
        ) : (
          <IonList lines="none" className="chat-list">
            {chats.map((c, i) => {
              const other = c.members.find((m) => m !== user?.uid) ?? '';
              const p = c.profiles[other] ?? { name: '…', photo: null };
              const n = c.unread?.[user?.uid ?? ''] ?? 0;
              return (
                <Reveal key={c.id} effect="left" delay={Math.min(i, 6) * 50}>
                  <IonItem button detail={false} className="chat-item" onClick={() => history.push(`/chat/${c.id}`)}>
                    <Avatar photo={p.photo} name={p.name} size={50} ring={n > 0} />
                    <div className="chat-item-body">
                      <div className="chat-item-top">
                        <strong>{p.name}</strong>
                        <small className="muted">{timeAgo(c.updatedAt, lang)}</small>
                      </div>
                      <p className={n ? 'unread' : 'muted'}>{c.lastMessage || '👋'}</p>
                    </div>
                    {n > 0 && <IonBadge color="danger">{n}</IonBadge>}
                  </IonItem>
                </Reveal>
              );
            })}
          </IonList>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Chats;
