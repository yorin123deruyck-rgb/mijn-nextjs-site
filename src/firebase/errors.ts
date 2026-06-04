'use client';

export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete' | 'write';
  requestResourceData?: any;
};

/**
 * Een gespecialiseerde foutklasse voor Firestore-rechtenfouten.
 * Bevat contextuele informatie over het pad, de operatie en de data.
 */
export class FirestorePermissionError extends Error {
  context: SecurityRuleContext;

  constructor(context: SecurityRuleContext) {
    const message = `Firestore permission denied: ${context.operation} op ${context.path}`;
    super(message);
    this.name = 'FirestorePermissionError';
    this.context = context;

    // Zorg ervoor dat de stacktrace correct is in moderne JS-omgevingen
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, FirestorePermissionError);
    }
  }

  /**
   * Formatteert de fout voor weergave in de console of UI.
   */
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      context: this.context,
    };
  }
}
