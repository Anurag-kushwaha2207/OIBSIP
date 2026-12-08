const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();
const PORT = Number(process.env.PORT) || 5050;
const SESSION_COOKIE_NAME = 'oibsip.sid';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

/* LOCAL JSON PERSISTENCE HELPERS */
function ensureDataStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, '[]', 'utf8');
  }
}

function readUsers() {
  ensureDataStore();
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  ensureDataStore();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

/* VALIDATION HELPERS */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,30}$/;

function isValidIdentifier(value) {
  return EMAIL_REGEX.test(value) || USERNAME_REGEX.test(value);
}

function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/\d/.test(password)) {
    return 'Password must contain at least 1 numeric digit.';
  }
  return null;
}

/* MIDDLEWARE CONFIGURATION */
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(
  session({
    name: SESSION_COOKIE_NAME,
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: false, // Set to true behind HTTPS proxy in production
      maxAge: 1000 * 60 * 60 * 2, // 2 hours
    },
  })
);

function requireAuthPage(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  return res.redirect('/login');
}

function requireAuthApi(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  return res.status(401).json({ success: false, message: 'Authentication required.' });
}

/* PAGE ROUTES (PROTECTED ROUTES REGISTERED BEFORE STATIC MIDDLEWARE) */
app.get('/', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.get(['/register', '/register.html'], (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'register.html'));
});

app.get(['/login', '/login.html'], (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'login.html'));
});

app.get(['/dashboard', '/dashboard.html'], requireAuthPage, (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.sendFile(path.join(PUBLIC_DIR, 'dashboard.html'));
});

app.use(express.static(PUBLIC_DIR));

/* AUTH API ROUTES */
app.post('/api/register', async (req, res) => {
  try {
    const fullName = String(req.body.fullName || '').trim();
    const identifier = String(req.body.identifier || '').trim();
    const password = String(req.body.password || '');
    const confirmPassword = String(req.body.confirmPassword || '');

    if (!fullName || !identifier || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required.',
      });
    }

    if (fullName.length < 2 || fullName.length > 80) {
      return res.status(400).json({
        success: false,
        message: 'Full name must be between 2 and 80 characters.',
      });
    }

    if (!isValidIdentifier(identifier)) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid email address or username (3–30 alphanumeric/._- characters).',
      });
    }

    const pwError = validatePassword(password);
    if (pwError) {
      return res.status(400).json({ success: false, message: pwError });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    const normalized = identifier.toLowerCase();
    const users = readUsers();
    const existing = users.find((u) => u.normalizedIdentifier === normalized);

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this username or email is already registered.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const newUser = {
      id: crypto.randomUUID(),
      fullName,
      identifier,
      normalizedIdentifier: normalized,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    writeUsers(users);

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Redirecting to login...',
      redirect: '/login?registered=1',
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error during registration. Please try again.',
    });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const identifier = String(req.body.identifier || '').trim();
    const password = String(req.body.password || '');

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter both your username/email and password.',
      });
    }

    const normalized = identifier.toLowerCase();
    const users = readUsers();
    const user = users.find((u) => u.normalizedIdentifier === normalized);

    // Always run bcrypt check or return generic error to prevent user enumeration
    const isMatch = user ? await bcrypt.compare(password, user.passwordHash) : false;

    if (!user || !isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please try again.',
      });
    }

    const loginAt = new Date().toISOString();

    req.session.regenerate((regenErr) => {
      if (regenErr) {
        console.error('Session regeneration error:', regenErr);
        return res.status(500).json({
          success: false,
          message: 'Could not establish a secure session.',
        });
      }

      req.session.user = {
        id: user.id,
        fullName: user.fullName,
        identifier: user.identifier,
        createdAt: user.createdAt,
        loginAt,
      };

      req.session.save((saveErr) => {
        if (saveErr) {
          console.error('Session save error:', saveErr);
          return res.status(500).json({
            success: false,
            message: 'Could not save session.',
          });
        }

        return res.status(200).json({
          success: true,
          message: 'Login successful.',
          redirect: '/dashboard',
        });
      });
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error during login. Please try again.',
    });
  }
});

app.get('/api/me', requireAuthApi, (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const sid = req.sessionID || '';
  const maskedSid = sid.length > 8 ? `${sid.slice(0, 4)}••••${sid.slice(-4)}` : '••••';

  res.json({
    success: true,
    user: {
      id: req.session.user.id,
      fullName: req.session.user.fullName,
      identifier: req.session.user.identifier,
      createdAt: req.session.user.createdAt,
      loginAt: req.session.user.loginAt,
    },
    security: {
      hashAlgorithm: 'bcryptjs (12 salt rounds)',
      sessionMode: 'Server-side express-session (HttpOnly cookie)',
      sessionIdPreview: maskedSid,
      storageEngine: 'Local JSON persistence (data/users.json)',
    },
  });
});

function destroySessionAndRespond(req, res, isApi) {
  if (!req.session) {
    res.clearCookie(SESSION_COOKIE_NAME);
    return isApi
      ? res.json({ success: true, redirect: '/login?loggedOut=1' })
      : res.redirect('/login?loggedOut=1');
  }

  req.session.destroy((err) => {
    res.clearCookie(SESSION_COOKIE_NAME);
    if (err) {
      console.error('Logout error:', err);
      if (isApi) {
        return res.status(500).json({ success: false, message: 'Failed to log out cleanly.' });
      }
      return res.redirect('/login');
    }
    return isApi
      ? res.json({ success: true, redirect: '/login?loggedOut=1' })
      : res.redirect('/login?loggedOut=1');
  });
}

app.post('/logout', (req, res) => {
  const wantsJson = req.headers.accept && req.headers.accept.includes('application/json');
  destroySessionAndRespond(req, res, Boolean(wantsJson));
});

app.get('/logout', (req, res) => {
  destroySessionAndRespond(req, res, false);
});

app.listen(PORT, () => {
  ensureDataStore();
  console.log(`Auth server running at http://localhost:${PORT}`);
});
