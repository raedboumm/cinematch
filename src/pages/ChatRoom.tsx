import React, { useEffect, useRef, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import {
  IonActionSheet,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonInput,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { film, send } from 'ionicons/icons';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { markRead, sendMessage, watchChat, watchMessages } from '../services/social';
import { watchFavorites } from '../services/favorites';
import { Avatar } from '../components/Bits';
import { timeAgo } from './Chats';
import type { Chat, FavoriteMovie, Message } from '../types';

const ChatRoom: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, lang } = useSettings();
  const { user } = useAuth();
  const history = useHistory();
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [favs, setFavs] = useState<FavoriteMovie[]>([]);
  const [pick, setPick] = useState(false);
  const content = useRef<HTMLIonContentElement>(null);

  useEffect(() => watchChat(id, setChat), [id]);
  useEffect(() => watchMessages(id, setMessages), [id]);
  useEffect(() => (user ? watchFavorites(user.uid, setFavs) : undefined), [user?.uid]);

  useEffect(() => {
    if (user && chat && (chat.unread?.[user.uid] ?? 0) > 0) markRead(id, user.uid).catch(() => undefined);
    setTimeout(() => content.current?.scrollToBottom(300), 60);
  }, [messages.length, chat?.unread?.[user?.uid ?? '']]);

  if (!user) return null;
  const otherUid = chat?.members.find((m) => m !== user.uid) ?? '';
  const other = chat?.profiles[otherUid] ?? { name: '…', photo: null };

  const submit = async () => {
    const v = text.trim();
    if (!v || !chat) return;
    setText('');
    await sendMessage(chat, user.uid, v);
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border glass-header">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/chats" text="" />
          </IonButtons>
          <IonTitle>
            <div className="chat-title" onClick={() => otherUid && history.push(`/user/${otherUid}`)}>
              <Avatar photo={other.photo} name={other.name} size={32} />
              <span>{other.name}</span>
            </div>
          </IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent ref={content} className="chat-room">
        <div className="messages">
          {messages.map((m) => {
            const mine = m.from === user.uid;
            return (
              <div key={m.id} className={`bubble-row ${mine ? 'mine' : ''}`}>
                <div className={`bubble pop3d ${m.movie ? 'movie-bubble' : ''}`}>
                  {m.movie ? (
                    <div className="bubble-movie" onClick={() => history.push(`/movie/${m.movie!.id}`)}>
                      {m.movie.poster && <img src={m.movie.poster} alt="" />}
                      <span>🎬 {m.movie.title}</span>
                    </div>
                  ) : (
                    m.text
                  )}
                  <small>{timeAgo(m.createdAt, lang)}</small>
                </div>
              </div>
            );
          })}
        </div>
      </IonContent>
      <IonFooter className="ion-no-border chat-footer">
        <div className="composer glass">
          <IonButton fill="clear" onClick={() => setPick(true)} disabled={!favs.length} aria-label={t('sendMovie')}>
            <IonIcon slot="icon-only" icon={film} />
          </IonButton>
          <IonInput
            value={text}
            placeholder={t('typeMessage')}
            onIonInput={(e) => setText(String(e.detail.value ?? ''))}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            enterkeyhint="send"
          />
          <IonButton className="send-btn" onClick={submit} disabled={!text.trim()}>
            <IonIcon slot="icon-only" icon={send} />
          </IonButton>
        </div>
      </IonFooter>
      <IonActionSheet
        isOpen={pick}
        header={t('sendMovie')}
        onDidDismiss={() => setPick(false)}
        buttons={[
          ...favs.slice(0, 12).map((f) => ({
            text: `🎬 ${f.title}`,
            handler: () => {
              if (chat) sendMessage(chat, user.uid, '', { id: f.id, title: f.title, poster: f.poster });
            },
          })),
          { text: t('cancel'), role: 'cancel' },
        ]}
      />
    </IonPage>
  );
};

export default ChatRoom;
