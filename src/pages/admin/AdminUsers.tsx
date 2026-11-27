import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import {
  IonAlert,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonList,
  IonPage,
  IonSearchbar,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import { setUserActive, watchAllUsers } from '../../services/admin';
import Reveal from '../../components/Reveal';
import { Avatar } from '../../components/Bits';
import type { AppUser } from '../../types';

const AdminUsers: React.FC = () => {
  const { t } = useSettings();
  const { user: me } = useAuth();
  const history = useHistory();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [q, setQ] = useState('');
  const [confirm, setConfirm] = useState<AppUser | null>(null);

  useEffect(() => watchAllUsers(setUsers), []);

  const s = q.toLowerCase();
  const list = users.filter((u) => `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(s));

  return (
    <IonPage>
      <IonHeader className="ion-no-border glass-header">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/admin" text="" />
          </IonButtons>
          <IonTitle>{t('users')} ({users.length})</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSearchbar className="cm-search" value={q} onIonInput={(e) => setQ(String(e.detail.value ?? ''))} />
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonList lines="none" className="admin-users">
          {list.map((u, i) => (
            <Reveal key={u.uid} effect="left" delay={Math.min(i, 8) * 40}>
              <IonItem className={`admin-user ${u.active ? '' : 'off'}`}>
                <div className="au-left" onClick={() => history.push(`/user/${u.uid}`)}>
                  <Avatar photo={u.photo} name={u.firstName} size={44} />
                  <div>
                    <strong>
                      {u.firstName} {u.lastName} {u.role === 'admin' && <span className="admin-pill small">ADMIN</span>}
                    </strong>
                    <small className="muted">
                      {u.email} · {u.age} · {u.taste.count} 🎬
                    </small>
                    <span className={`status ${u.active ? 'on' : 'off'}`}>{u.active ? t('active') : t('deactivated')}</span>
                  </div>
                </div>
                {u.uid !== me?.uid && (
                  <IonButton
                    slot="end"
                    size="small"
                    fill={u.active ? 'outline' : 'solid'}
                    color={u.active ? 'danger' : 'success'}
                    onClick={() => (u.active ? setConfirm(u) : setUserActive(u.uid, true))}
                  >
                    {u.active ? t('deactivate') : t('activate')}
                  </IonButton>
                )}
              </IonItem>
            </Reveal>
          ))}
        </IonList>
        <IonAlert
          isOpen={!!confirm}
          header={confirm ? `${confirm.firstName} ${confirm.lastName}` : ''}
          message={t('confirmDeactivate')}
          onDidDismiss={() => setConfirm(null)}
          buttons={[
            { text: t('cancel'), role: 'cancel' },
            { text: t('deactivate'), role: 'destructive', handler: () => { if (confirm) setUserActive(confirm.uid, false); } },
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default AdminUsers;
