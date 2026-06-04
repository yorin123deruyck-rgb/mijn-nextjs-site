'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

/**
 * Luistert naar globale Firebase-fouten en toont deze aan de gebruiker.
 * In development mode worden deze fouten ook naar de console gepusht
 * met extra context voor debugging van Security Rules.
 */
export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handlePermissionError = (error: FirestorePermissionError) => {
      // Log de volledige context in de console voor de developer
      console.group('🔥 Firebase Security Rule Denied');
      console.error('Bericht:', error.message);
      console.log('Pad:', error.context.path);
      console.log('Operatie:', error.context.operation);
      if (error.context.requestResourceData) {
        console.log('Data:', error.context.requestResourceData);
      }
      console.groupEnd();

      // Toon een toast aan de gebruiker
      toast({
        variant: 'destructive',
        title: 'Toegang geweigerd',
        description: `Je hebt geen rechten om deze actie (${error.context.operation}) uit te voeren op dit onderdeel.`,
      });

      // In development mode gooien we de fout ook 'echt' zodat Next.js de error overlay toont
      if (process.env.NODE_ENV === 'development') {
        // We gebruiken een timeout om te voorkomen dat React in een loop raakt tijdens renderen
        setTimeout(() => {
          throw error;
        }, 0);
      }
    };

    errorEmitter.on('permission-error', handlePermissionError);

    return () => {
      errorEmitter.off('permission-error', handlePermissionError);
    };
  }, [toast]);

  return null;
}
