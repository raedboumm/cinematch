import React from 'react';
import { Redirect, Route } from 'react-router-dom';
import {
  IonApp,
  IonBadge,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { compass, heart, person, search, sparkles } from 'ionicons/icons';

/* Ionic core CSS */
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';
import '@ionic/react/css/palettes/dark.class.css';
/* CinéMatch theme */
import './theme/variables.css';
import './theme/global.css';

import { firebaseReady } from './lib/firebase';
import { cinemaTransition } from './lib/animations';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { AuthProvider, useAuth } from './context/AuthContext';

import Setup from './pages/Setup';
import Welcome from './pages/Welcome';
import Login from './pages/Login';
import Register from './pages/Register';
import Discover from './pages/Discover';
import Search from './pages/Search';
import Favorites from './pages/Favorites';
import Matches from './pages/Matches';
import Me from './pages/Me';
import MovieDetail from './pages/MovieDetail';
import UserProfile from './pages/UserProfile';
import Chats from './pages/Chats';
import ChatRoom from './pages/ChatRoom';
import EditProfile from './pages/EditProfile';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminMovies from './pages/admin/AdminMovies';

setupIonicReact({ mode: 'ios' });

const Splash: React.FC = () => (
  <div className="splash">
    <div className="splash-logo">
      <div className="logo-orb" />
      <h1>CinéMatch</h1>
    </div>
  </div>
);

const Tabs: React.FC = () => {
  const { t } = useSettings();
  const { unread } = useAuth();
  return (
    <IonTabs>
      <IonRouterOutlet>
        <Route exact path="/tabs/discover" component={Discover} />
        <Route exact path="/tabs/search" component={Search} />
        <Route exact path="/tabs/favorites" component={Favorites} />
        <Route exact path="/tabs/matches" component={Matches} />
        <Route exact path="/tabs/me" component={Me} />
        <Route exact path="/tabs">
          <Redirect to="/tabs/discover" />
        </Route>
      </IonRouterOutlet>
      <IonTabBar slot="bottom" className="glass-tabbar">
        <IonTabButton tab="discover" href="/tabs/discover">
          <IonIcon icon={compass} />
          <IonLabel>{t('discover')}</IonLabel>
        </IonTabButton>
        <IonTabButton tab="search" href="/tabs/search">
          <IonIcon icon={search} />
          <IonLabel>{t('search')}</IonLabel>
        </IonTabButton>
        <IonTabButton tab="favorites" href="/tabs/favorites">
          <IonIcon icon={heart} />
          <IonLabel>{t('favorites')}</IonLabel>
        </IonTabButton>
        <IonTabButton tab="matches" href="/tabs/matches">
          <IonIcon icon={sparkles} />
          <IonLabel>{t('matches')}</IonLabel>
          {unread > 0 && <IonBadge color="danger">{unread}</IonBadge>}
        </IonTabButton>
        <IonTabButton tab="me" href="/tabs/me">
          <IonIcon icon={person} />
          <IonLabel>{t('me')}</IonLabel>
        </IonTabButton>
      </IonTabBar>
    </IonTabs>
  );
};

const Routes: React.FC = () => {
  const { user, loading } = useAuth();
  if (loading) return <Splash />;

  const authed = (C: React.FC) => () => (user ? <C /> : <Redirect to="/welcome" />);
  const guest = (C: React.FC) => () => (user ? <Redirect to="/tabs/discover" /> : <C />);
  const admin = (C: React.FC) => () =>
    user?.role === 'admin' ? <C /> : <Redirect to={user ? '/tabs/discover' : '/welcome'} />;

  return (
    <IonReactRouter>
      <IonRouterOutlet animation={cinemaTransition} className="cinema-outlet">
        <Route exact path="/welcome" render={guest(Welcome)} />
        <Route exact path="/login" render={guest(Login)} />
        <Route exact path="/register" render={guest(Register)} />
        <Route path="/tabs" render={authed(Tabs)} />
        <Route exact path="/movie/:id" render={authed(MovieDetail)} />
        <Route exact path="/user/:uid" render={authed(UserProfile)} />
        <Route exact path="/chats" render={authed(Chats)} />
        <Route exact path="/chat/:id" render={authed(ChatRoom)} />
        <Route exact path="/edit-profile" render={authed(EditProfile)} />
        <Route exact path="/admin" render={admin(AdminDashboard)} />
        <Route exact path="/admin/users" render={admin(AdminUsers)} />
        <Route exact path="/admin/movies" render={admin(AdminMovies)} />
        <Route exact path="/">
          <Redirect to={user ? '/tabs/discover' : '/welcome'} />
        </Route>
      </IonRouterOutlet>
    </IonReactRouter>
  );
};

const App: React.FC = () => (
  <IonApp>
    <SettingsProvider>
      {firebaseReady ? (
        <AuthProvider>
          <Routes />
        </AuthProvider>
      ) : (
        <Setup />
      )}
    </SettingsProvider>
  </IonApp>
);

export default App;
