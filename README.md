# 🎬 CinéMatch

**Find people who love the movies you love.**
CinéMatch is an Ionic + React mobile app. Users build a list of favorite movies with **TMDB**, and an algorithm finds other users whose taste matches theirs by **more than 75 %**. Then they can follow each other, chat, share movies and review films.

> Mini-project: Movie Management App (Ionic · TMDB · Firebase)

---

## ✨ Features

### Required by the brief
| # | Feature | Where |
|---|---------|-------|
| 1 | Ionic app using the public **TMDB API** | `src/lib/tmdb.ts` |
| 2 | Sign up with **first name, last name, age** + **photo from the phone camera** (Capacitor Camera), login | `pages/Register.tsx`, `pages/Login.tsx`, `lib/image.ts` |
| 3 | Each user manages their **own list of favorite movies** (search + add from TMDB) | `pages/Search.tsx`, `pages/Favorites.tsx`, `services/favorites.ts` |
| 4 | **Admin**: add movies (from TMDB **or** manually), **deactivate** users (never delete) | `pages/admin/*`, `services/admin.ts` |
| 5 | **Matching** > 75 % based on favorites, genres, actors, release years, ratings | `services/matching.ts`, `pages/Matches.tsx` |
| 6 | All data stored in **Firebase** (Auth + Firestore) | `lib/firebase.ts`, `firestore.rules` |
| 7 | Technology: **Ionic React** + TypeScript + Vite + Capacitor | — |

### Extras
- 💬 **Real-time chat** with your matches (unread badges, send a movie card in chat)
- 👥 **Follow / followers** system and public profiles with “movies in common”
- ⭐ **Ratings & reviews** (1–5 stars + comment) on every movie
- ▶️ **Trailers** (YouTube), full **cast**, “you may also like”
- 📊 **Admin dashboard**: KPIs, most-loved movies, favorite genres and age groups
- 🌗 **Dark / light** theme · 🌍 **English / Français / العربية** (with full RTL)
- 🎥 **3D & scroll animations**:
  - 3D “door” page transitions (custom Ionic `createAnimation`)
  - parallax heroes that tilt back in 3D and blur as you scroll
  - **coverflow 3D carousels** (cards rotate depending on their position)
  - tilt-to-pointer posters with light glare, animated 3D poster wall
  - scroll-reveal entrances (flip, swing, zoom, slide in 3D)
  - flip cards for match details, 3D genre buttons, fanned poster shelf, orbiting logo
  - respects *reduced motion* accessibility settings

---

## 🎯 Matching algorithm

| Criterion | Weight | How it is measured |
|---|---|---|
| Identical favorite movies | **35 %** | overlap of the two favorite lists |
| Common preferred genres | **25 %** | genres chosen at sign-up + top 3 genres in favorites |
| Common actors | **20 %** | top-billed actors of the favorite movies |
| Release year proximity | **10 %** | 1 − \|avgYearA − avgYearB\| / 25 |
| TMDB rating proximity | **10 %** | 1 − \|avgRatingA − avgRatingB\| / 3 |

`score = 35·fav + 25·genres + 20·actors + 10·year + 10·rating` → **match when score > 75 %**.

Overlaps use the **overlap coefficient** `|A∩B| / min(|A|,|B|)`, so a user with 5 favorites can still fully match a user with 50.
Each user document keeps a small *taste profile* (`taste` field), updated every time a favorite is added or removed, so finding matches is a single query.

---

## 🚀 Getting started

### 1. Install
```bash
npm install
```

### 2. TMDB key
1. Create a free account on <https://www.themoviedb.org>.
2. Go to **Settings → API** and request an API key (Developer).
3. Copy the **API Key (v3 auth)**.

### 3. Firebase project
1. Go to <https://console.firebase.google.com> → **Add project**.
2. **Build → Authentication → Get started → Email/Password → Enable**.
3. **Build → Firestore Database → Create database** (production mode).
4. Open the **Rules** tab, paste the content of [`firestore.rules`](firestore.rules), and click **Publish**.
5. **Project settings → Your apps → Web (</>)** → register the app and copy the config values.

> Profile photos are resized to a small JPEG and stored in Firestore, so you do **not** need Firebase Storage (which requires the paid plan).

### 4. `.env`
Copy `.env.example` to `.env` and fill it in:
```env
VITE_TMDB_API_KEY=xxxxxxxx
VITE_FIREBASE_API_KEY=xxxxxxxx
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=000000000
VITE_FIREBASE_APP_ID=1:000:web:xxxx
```

### 5. Run
```bash
npm run dev        # http://localhost:8100
```

### 6. Make yourself admin
Sign up in the app, then in the Firebase console open **Firestore → users → (your user)** and change `role` from `"user"` to `"admin"`. Reload the app: **Me → Admin panel** appears.

### 7. Run on a phone (optional)
```bash
npx cap add android
npm run cap:android   # opens Android Studio
```
Add the camera permission (Android) to `android/app/src/main/AndroidManifest.xml`:
```xml
<uses-permission android:name="android.permission.CAMERA" />
```

---

## 🗂️ Project structure
```
src/
├─ App.tsx                 routes, tabs, 3D page transition
├─ lib/                    firebase, tmdb, i18n (EN/FR/AR), genres, camera, animations
├─ context/                AuthContext (live user + unread), SettingsContext (theme, language)
├─ services/               auth, favorites (+ taste profile), matching, social (follow, chat), reviews, admin
├─ components/             Tilt3D, Reveal, Coverflow, MovieCard, MovieRow, MatchRing, Bits
├─ hooks/useParallax.ts    scroll-driven CSS variables for parallax / 3D
├─ pages/                  Welcome, Login, Register, Discover, Search, Favorites, Matches,
│                          Me, EditProfile, MovieDetail, UserProfile, Chats, ChatRoom
│  └─ admin/               AdminDashboard, AdminUsers, AdminMovies
└─ theme/                  variables.css (palette), global.css (design + animations)
```

## 🗄️ Firestore data model
```
users/{uid}                 profile, role, active, preferredGenres, taste{...}
users/{uid}/favorites/{id}  movie snapshot + top cast
movies/{id}                 catalog added by admins (TMDB or manual "m_…")
reviews/{movieId_uid}       rating 1-5, text
follows/{from_to}
chats/{uidA_uidB}           members, profiles, lastMessage, unread{uid: n}
chats/{id}/messages/{id}    from, text, movie?
```

---
This product uses the TMDB API but is not endorsed or certified by TMDB.
