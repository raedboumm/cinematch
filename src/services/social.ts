import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { AppUser, Chat, Message } from '../types';

/* ---------- users ---------- */
export async function getUser(uid: string): Promise<AppUser | null> {
  const s = await getDoc(doc(db(), 'users', uid));
  return s.exists() ? (s.data() as AppUser) : null;
}

/* ---------- follow ---------- */
const followId = (from: string, to: string) => `${from}_${to}`;

export async function follow(from: string, to: string) {
  await setDoc(doc(db(), 'follows', followId(from, to)), { from, to, createdAt: Date.now() });
}
export async function unfollow(from: string, to: string) {
  await deleteDoc(doc(db(), 'follows', followId(from, to)));
}
export function watchIsFollowing(from: string, to: string, cb: (v: boolean) => void) {
  return onSnapshot(doc(db(), 'follows', followId(from, to)), (s) => cb(s.exists()));
}
export async function followCounts(uid: string) {
  const [a, b] = await Promise.all([
    getCountFromServer(query(collection(db(), 'follows'), where('to', '==', uid))),
    getCountFromServer(query(collection(db(), 'follows'), where('from', '==', uid))),
  ]);
  return { followers: a.data().count, following: b.data().count };
}

/* ---------- chat ---------- */
export const chatIdFor = (a: string, b: string) => [a, b].sort().join('_');

export async function openChat(me: AppUser, other: AppUser): Promise<string> {
  const id = chatIdFor(me.uid, other.uid);
  const ref = doc(db(), 'chats', id);
  const s = await getDoc(ref);
  const profiles = {
    [me.uid]: { name: `${me.firstName} ${me.lastName}`, photo: me.photo },
    [other.uid]: { name: `${other.firstName} ${other.lastName}`, photo: other.photo },
  };
  if (!s.exists()) {
    await setDoc(ref, {
      id,
      members: [me.uid, other.uid],
      profiles,
      lastMessage: '',
      updatedAt: Date.now(),
      unread: { [me.uid]: 0, [other.uid]: 0 },
    });
  } else {
    await updateDoc(ref, { profiles });
  }
  return id;
}

export function watchChats(uid: string, cb: (c: Chat[]) => void) {
  return onSnapshot(query(collection(db(), 'chats'), where('members', 'array-contains', uid)), (snap) =>
    cb(snap.docs.map((d) => d.data() as Chat).sort((a, b) => b.updatedAt - a.updatedAt))
  );
}

export function watchChat(id: string, cb: (c: Chat | null) => void) {
  return onSnapshot(doc(db(), 'chats', id), (s) => cb(s.exists() ? (s.data() as Chat) : null));
}

export function watchMessages(chatId: string, cb: (m: Message[]) => void) {
  return onSnapshot(collection(db(), 'chats', chatId, 'messages'), (snap) =>
    cb(
      snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Message, 'id'>) }))
        .sort((a, b) => a.createdAt - b.createdAt)
    )
  );
}

export async function sendMessage(chat: Chat, from: string, text: string, movie?: Message['movie']) {
  const to = chat.members.find((m) => m !== from)!;
  await addDoc(collection(db(), 'chats', chat.id, 'messages'), {
    from,
    text,
    movie: movie ?? null,
    createdAt: Date.now(),
    serverAt: serverTimestamp(),
  });
  await updateDoc(doc(db(), 'chats', chat.id), {
    lastMessage: movie ? `🎬 ${movie.title}` : text,
    updatedAt: Date.now(),
    [`unread.${to}`]: increment(1),
  });
}

export async function markRead(chatId: string, uid: string) {
  await updateDoc(doc(db(), 'chats', chatId), { [`unread.${uid}`]: 0 });
}
