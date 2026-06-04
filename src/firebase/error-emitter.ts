'use client';

import { EventEmitter } from 'events';

/**
 * Een centrale emitter voor Firebase-gerelateerde fouten.
 * Wordt voornamelijk gebruikt om FirestorePermissionError te communiceren
 * naar de FirebaseErrorListener component.
 */
export const errorEmitter = new EventEmitter();
