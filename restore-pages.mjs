import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pagesDir = path.join(__dirname, '..', 'pages');

const NAV_CSS = '<link href="../css/navbar.css?v=gh-logo-v3" rel="stylesheet"/>';
const FOOT_CSS = '<link href="../css/footer.css?v=gh-logo-v3" rel="stylesheet"/>';
const READABLE = '<link href="../css/gh-readable-text.css" rel="stylesheet"/>';
const PROTECTED_SCRIPTS = `<script src="../js/store.js"></script>
<script src="../js/auth-guard.js"></script>
<script defer src="../js/navbar.js?v=navbar-fix-v3"></script>
<script defer src="../js/footer.js"></script>`;

function write(name, content) {
  const filePath = path.join(pagesDir, name);
  fs.mkdirSync(pagesDir, { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  const stat = fs.statSync(filePath);
  console.log(`${name}\t${stat.size}`);
}

write('index.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Gadget Hub</title>
<meta http-equiv="refresh" content="0;url=./login.html"/>
<link rel="stylesheet" href="../css/index.css"/>
<noscript><meta http-equiv="refresh" content="0;url=./login.html"/></noscript>
</head>
<body>
<main><p>Redirecting to <a href="./login.html">Sign In</a>…</p></main>
<script src="../js/index.js"></script>
</body>
</html>
`);

write('coming-soon.html', `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<meta http-equiv="refresh" content="0;url=./categories.html"/>
<title>Redirecting — Gadget Hub</title>
<script>window.location.replace('./categories.html');</script>
</head>
<body>
<p>Redirecting to <a href="./categories.html">Categories</a>…</p>
</body>
</html>
`);

write('login.html', `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>Sign In — Gadget Hub</title>
<link href="../css/auth.css?v=gh-logo-v3" rel="stylesheet"/>
</head>
<body class="gh-auth-page">
<div class="gh-auth-split">
  <aside class="gh-auth-hero gh-auth-hero--cover gh-auth-hero--content-top" style="--auth-hero-image: url('../asset/categories-clean/login%201.png')">
    <div class="gh-auth-hero__mesh" aria-hidden="true"></div>
    <div class="gh-auth-hero__content">
      <div class="gh-auth-hero__badge"><span class="gh-auth-hero__badge-dot"></span>Smart Gadgets · Everyday Life</div>
      <h2 class="gh-auth-hero__title">Welcome to <span>Gadget Hub</span></h2>
      <p class="gh-auth-hero__lead">Sign in to track orders, save wishlists, and unlock exclusive smart gadget deals.</p>
      <div class="gh-auth-hero__features">
        <span class="gh-auth-hero__feature"><span class="gh-auth-hero__feature-icon">✓</span> Secure checkout</span>
        <span class="gh-auth-hero__feature"><span class="gh-auth-hero__feature-icon">✓</span> Fast delivery</span>
        <span class="gh-auth-hero__feature"><span class="gh-auth-hero__feature-icon">✓</span> Genuine products</span>
      </div>
    </div>
  </aside>
  <main class="gh-auth-panel">
    <div class="gh-auth-card">
      <div class="gh-auth-mobile-hero"><p class="gh-auth-mobile-hero__title">Sign in to Gadget Hub</p></div>
      <div class="gh-auth-card__logo-wrap">
        <img src="../asset/gadgets-hub-logo.png?v=gh-logo-v3" class="gh-auth-card__logo" alt="Gadget Hub" width="82" height="76" decoding="async"/>
      </div>
      <h1 class="gh-auth-card__title">Sign In</h1>
      <p class="gh-auth-card__subtitle">Enter your details to access your account</p>
      <div id="auth-alert" class="gh-auth-alert" role="alert"></div>
      <form id="login-form" novalidate>
        <div class="gh-auth-field">
          <label class="gh-auth-label" for="email">Email Address</label>
          <input class="gh-auth-input" type="email" id="email" name="email" placeholder="you@email.com" autocomplete="email" required/>
          <p class="gh-auth-error" id="email-err"></p>
        </div>
        <div class="gh-auth-field">
          <label class="gh-auth-label" for="password">Password</label>
          <div class="gh-auth-input-wrap">
            <input class="gh-auth-input" type="password" id="password" name="password" placeholder="Enter your password" autocomplete="current-password" required/>
            <button type="button" class="gh-auth-pw-toggle" id="pw-toggle" aria-label="Show password">
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
            </button>
          </div>
          <p class="gh-auth-error" id="pw-err"></p>
        </div>
        <div class="gh-auth-row">
          <label class="gh-auth-check"><input type="checkbox" id="remember" name="remember"/> Remember me</label>
          <a class="gh-auth-link-inline" href="./forgot-password.html">Forgot password?</a>
        </div>
        <button type="submit" class="gh-auth-btn gh-auth-btn--primary" id="login-btn">Sign In</button>
      </form>
      <div class="gh-auth-divider">or</div>
      <button type="button" class="gh-auth-btn gh-auth-btn--google" id="google-btn">
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        <span class="gh-auth-btn__label">Continue with Google</span>
      </button>
      <p class="gh-auth-footer">New to Gadget Hub? <a href="./signup.html">Create an account</a></p>
    </div>
  </main>
</div>
<script src="../js/store.js"></script>
<script src="../js/google-auth-config.js"></script>
<script src="../js/google-auth.js"></script>
<script src="../js/auth.js"></script>
<script>
GhAuth.ready(function () {
  if (GhAuth.redirectIfLoggedIn()) return;
  var form = document.getElementById('login-form');
  var emailEl = document.getElementById('email');
  var pwEl = document.getElementById('password');
  var rememberEl = document.getElementById('remember');
  var alertEl = document.getElementById('auth-alert');
  var submitBtn = document.getElementById('login-btn');
  GhAuth.loadRememberedEmail(emailEl);
  if (localStorage.getItem('gh_remember_email')) rememberEl.checked = true;
  GhAuth.bindPasswordToggle(document.getElementById('pw-toggle'), pwEl);
  GhGoogleAuth.bindButton(document.getElementById('google-btn'), {
    redirectUrl: GhAuth.getRedirectUrl(),
    onSuccess: function () {
      GhAuth.showAlert(alertEl, 'Signed in with Google! Redirecting…', 'success');
      setTimeout(function () { window.location.href = GhAuth.getRedirectUrl(); }, 900);
    },
    onError: function (msg) { GhAuth.showAlert(alertEl, msg, 'error'); }
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    GhAuth.hideAlert(alertEl);
    var email = emailEl.value.trim();
    var pw = pwEl.value;
    var hasError = false;
    hasError = GhAuth.setFieldError(emailEl, document.getElementById('email-err'), !email || !GhAuth.EMAIL_RE.test(email) ? 'Enter a valid email address' : '') || hasError;
    hasError = GhAuth.setFieldError(pwEl, document.getElementById('pw-err'), !pw || pw.length < 6 ? 'Password must be at least 6 characters' : '') || hasError;
    if (hasError) return;
    GhAuth.setButtonLoading(submitBtn, true);
    setTimeout(function () {
      var ok = Store.auth.login(email, pw);
      if (ok) {
        if (rememberEl.checked) GhAuth.rememberEmail(email); else GhAuth.clearRememberedEmail();
        GhAuth.showAlert(alertEl, 'Welcome back! Redirecting…', 'success');
        setTimeout(function () { window.location.href = GhAuth.getRedirectUrl(); }, 900);
      } else {
        GhAuth.setButtonLoading(submitBtn, false);
        GhAuth.showAlert(alertEl, 'Invalid email or password. Please try again.', 'error');
      }
    }, 400);
  });
});
</script>
</body>
</html>
`);

console.log('Batch 1 done (partial)');
