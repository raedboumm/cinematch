import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { emptyTaste, type AppUser } from '../types';

export interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  age: number;
  photo: string | null;
  bio: string;
  preferredGenres: number[];
}

export async function register(input: RegisterInput): Promise<AppUser> {
  const cred = await createUserWithEmailAndPassword(auth(), input.email.trim(), input.password);
  const user: AppUser = {
    uid: cred.user.uid,
    email: input.email.trim().toLowerCase(),
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    age: input.age,
    photo: input.photo,
    bio: input.bio.trim(),
    role: 'user',
    active: true,
    preferredGenres: input.preferredGenres,
    createdAt: Date.now(),
    taste: { ...emptyTaste(), topGenres: input.preferredGenres },
  };
  await setDoc(doc(db(), 'users', user.uid), user);
  return user;
}

export async function login(email: string, password: string): Promise<AppUser> {
  const cred = await signInWithEmailAndPassword(auth(), email.trim(), password);
  const snap = await getDoc(doc(db(), 'users', cred.user.uid));
  const user = snap.data() as AppUser | undefined;
  if (!user || user.active === false) {
    await signOut(auth());
    throw new Error('DEACTIVATED');
  }
  return user;
}

export const logout = () => signOut(auth());

export async function updateProfile(uid: string, patch: Partial<Pick<AppUser, 'firstName' | 'lastName' | 'age' | 'bio' | 'photo' | 'preferredGenres'>>) {
  await updateDoc(doc(db(), 'users', uid), patch as Record<string, unknown>);
}

export const authErrorKey = (e: unknown): string => {
  const code = (e as { code?: string; message?: string })?.code ?? (e as Error)?.message ?? '';
  if (code === 'DEACTIVATED') return 'errDeactivated';
  if (code.includes('email-already-in-use')) return 'errEmailUsed';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found') || code.includes('invalid-email')) return 'errLogin';
  if (code.includes('weak-password')) return 'errPassword';
  return 'errGeneric';
};
