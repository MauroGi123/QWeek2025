// A custom error class for Firestore permission errors to provide more context.
export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  requestResourceData?: any;
};

const ERROR_MESSAGE_PREAMBLE = `FirestoreError: Missing or insufficient permissions: The following request was denied by Firestore Security Rules:`;

export class FirestorePermissionError extends Error {
  public readonly context: SecurityRuleContext;
  constructor(context: SecurityRuleCode, public cause?: any) {
    const contextString = JSON.stringify(context, null, 2);
    const message = `${ERROR_MESSAGE_PREAMBLE}\n${contextString}`;
    super(message);
    this.name = 'FirestorePermissionError';
    this.context = context;
    if (this.cause) {
      this.stack = this.stack + '\n' + this.cause.stack;
    }
  }
}
