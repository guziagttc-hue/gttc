'use client';

import { initializeFirebase } from './index';
import { FirebaseProvider } from './provider';
import React from 'react';

// This provider is responsible for initializing Firebase on the client-side.
// It should be used as a wrapper around the root layout of the application.
export function FirebaseClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { firebaseApp, auth, firestore } = initializeFirebase();

  return (
    <FirebaseProvider value={{ firebaseApp, auth, firestore }}>
      {children}
    </FirebaseProvider>
  );
}
