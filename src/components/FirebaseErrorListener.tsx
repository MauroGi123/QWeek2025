'use client';
import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';

// This is a client component that will listen for 'permission-error' events
// and throw them as uncaught exceptions to be picked up by Next.js's
// development error overlay. This is only for development, you might want
// a different behavior in production.
export function FirebaseErrorListener() {
  useEffect(() => {
    const handleError = (error: Error) => {
      // In a production environment, you might want to log this to a service
      // like Sentry, but in development, we just want to see the error overlay.
      if (process.env.NODE_ENV === 'development') {
        // Throwing the error here will cause it to be caught by the Next.js
        // error boundary and displayed in the development overlay.
        throw error;
      } else {
        // In production, you could log the error without throwing it,
        // so it doesn't crash the app for the user.
        console.error('Firestore Permission Error:', error);
      }
    };

    errorEmitter.on('permission-error', handleError);

    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, []);

  return null; // This component doesn't render anything
}
