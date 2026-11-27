import { collection, deleteDoc, doc, onSnapshot, query, setDoc, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { AppUser, Review } from '../types';

export function watchReviews(movieId: string, cb: (r: Review[]) => void) {
  return onSnapshot(query(collection(db(), 'reviews'), where('movieId', '==', movieId)), (snap) =>
    cb(snap.docs.map((d) => d.data() as Review).sort((a, b) => b.createdAt - a.createdAt))
  );
}

export function watchUserReviews(uid: string, cb: (r: Review[]) => void) {
  return onSnapshot(query(collection(db(), 'reviews'), where('uid', '==', uid)), (snap) =>
    cb(snap.docs.map((d) => d.data() as Review).sort((a, b) => b.createdAt - a.createdAt))
  );
}

export async function saveReview(user: AppUser, movieId: string, movieTitle: string, rating: number, text: string) {
  const id = `${movieId}_${user.uid}`;
  const review: Review = {
    id,
    movieId,
    movieTitle,
    uid: user.uid,
    name: `${user.firstName} ${user.lastName}`,
    photo: user.photo,
    rating,
    text: text.trim(),
    createdAt: Date.now(),
  };
  await setDoc(doc(db(), 'reviews', id), review);
}

export const deleteReview = (id: string) => deleteDoc(doc(db(), 'reviews', id));
