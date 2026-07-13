import { type App, cert, getApps, initializeApp } from "firebase-admin/app";
import { type Auth, getAuth } from "firebase-admin/auth";
import { type Firestore, getFirestore } from "firebase-admin/firestore";

// Server-only: relies on FIREBASE_ADMIN_* secrets, never import from
// client components.
const adminConfig = {
  projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
  clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
  // Escaped newlines in .env files must be restored before use.
  privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n"),
};

export const firebaseAdminApp: App =
  getApps()[0] ?? initializeApp({ credential: cert(adminConfig) });

export const adminAuth: Auth = getAuth(firebaseAdminApp);
export const adminDb: Firestore = getFirestore(firebaseAdminApp);
