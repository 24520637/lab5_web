const invalidTokenCodes = new Set([
  'auth/argument-error',
  'auth/invalid-argument',
  'auth/id-token-expired',
  'auth/id-token-revoked',
  'auth/user-disabled',
  'auth/invalid-id-token',
]);

export function requireFirebaseToken(verifyIdToken) {
  return async (req, res, next) => {
    const token = /^Bearer (\S+)$/i.exec(req.get('authorization') ?? '')?.[1];
    if (!token) return res.status(401).json({ error: 'A Firebase ID token is required.' });

    try {
      req.identity = await verifyIdToken(token);
    } catch (error) {
      if (invalidTokenCodes.has(error.code)) {
        return res.status(401).json({ error: 'The Firebase ID token is invalid or expired.' });
      }
      throw error;
    }

    next();
  };
}
