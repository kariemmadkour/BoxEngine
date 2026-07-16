"use client";

import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import { useEffect, useState } from "react";

import { auth } from "@/lib/firebase/client";

interface AuthState {
  user: User | null;
  isAdmin: boolean;
  isLoading: boolean;
}

/** Admin-ness comes from a Firebase Auth custom claim (`admin: true`), set
 * server-side via the Admin SDK -- never trust a Firestore doc a client
 * could theoretically write to for this kind of gate. */
export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({ user: null, isAdmin: false, isLoading: true });

  useEffect(() => {
    return onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setState({ user: null, isAdmin: false, isLoading: false });
        return;
      }
      const token = await user.getIdTokenResult();
      setState({ user, isAdmin: token.claims.admin === true, isLoading: false });
    });
  }, []);

  return state;
}

export async function login(email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(auth, email, password);
}

export async function logout(): Promise<void> {
  await signOut(auth);
}
