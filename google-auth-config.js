/**
 * Google OAuth 2.0 — Web Client configuration
 *
 * Production setup (Google Cloud Console):
 * 1. Create a project → APIs & Services → Credentials
 * 2. Create OAuth 2.0 Client ID → Application type: Web application
 * 3. Authorized JavaScript origins: http://127.0.0.1:8080 and your production URL
 * 4. Paste the Client ID below
 *
 * When clientId is empty, demoMode signs users in with the email on the form
 * (portfolio / local development — no Google Cloud project required).
 */
window.GOOGLE_AUTH_CONFIG = {
  clientId: '',
  demoMode: true
};
