import nodemailer from 'nodemailer';
import { promisify } from 'node:util';
import { randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';

const derive = promisify(scrypt);
async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await derive(password, salt, 64);
  return 'scrypt$' + salt + '$' + key.toString('hex');
}

export async function passwordMatches(password, stored) {
  if (typeof stored !== 'string') return false;
  if (!/^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/.test(stored)) {
    return stored === password;
  }
  const [, salt, digest] = stored.split('$');
  return timingSafeEqual(await derive(password, salt, 64), Buffer.from(digest, 'hex'));
}

export function installSignup(app, pool, signAppToken, adminEmail) {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '');
  const mail = user && pass ? nodemailer.createTransport({
    service: 'gmail', auth: { user, pass }, connectionTimeout: 15000, socketTimeout: 30000
  }) : null;
  const pending = new Map();
  const limits = new Map();
  const minute = 60000;
  setInterval(() => {
    const now = Date.now();
    for (const [id, entry] of pending) {
      if (entry.expires <= now && !entry.busy) pending.delete(id);
    }
    for (const [key, limit] of limits) {
      if (limit.until <= now) limits.delete(key);
    }
  }, minute).unref();

  function allow(key, maximum) {
    const now = Date.now();
    let limit = limits.get(key);
    if (!limit || now >= limit.until) {
      limit = { count: 0, until: now + 15 * minute };
      limits.set(key, limit);
    }
    return ++limit.count <= maximum;
  }

  async function send(entry) {
    const code = String(randomInt(100000, 1000000));
    await mail.sendMail({
      from: { name: 'UniMate', address: user },
      to: entry.email, subject: 'UniMate verification code',
      text: 'Your UniMate verification code is ' + code + '. It expires in 10 minutes. If you did not request it, ignore this email.'
    });
    entry.code = code;
    entry.expires = Date.now() + 10 * minute;
    entry.resendAt = Date.now() + minute;
    entry.attempts = 5;
  }

  app.post('/api/register', async (req, res) => {
    const { full_name, email: input, password, role: requestedRole } = req.body || {};
    const role = requestedRole === 'admin' ? 'admin' : 'student';
    const email = typeof input === 'string' ? input.trim().toLowerCase() : '';
    if (!/^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@gju\.edu\.jo$/.test(email) ||
        email.length > 100 || email === adminEmail?.toLowerCase()) {
      return res.status(400).json({ error: 'Use a valid GJU university email.' });
    }
    if (typeof full_name !== 'string' || !full_name.trim() || full_name.length > 100 ||
        typeof password !== 'string' || password.length < 8 || password.length > 256) {
      return res.status(400).json({ error: 'Enter your full name and an 8–256 character password.' });
    }
    if (!mail) return res.status(503).json({ error: 'Configure Gmail in the backend .env and restart.' });
    if (!allow(req.ip, 30) || !allow(email, 5)) {
      return res.status(429).json({ error: 'Too many requests. Try again in 15 minutes.' });
    }
    try {
      const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
      if (rows.length) return res.status(409).json({ error: 'Email already registered. Sign in.' });
      const entry = {
        email,
        name: full_name.trim(),
        hash: await hashPassword(password),
        role,
      };
      await send(entry);
      const challengeId = randomBytes(24).toString('hex');
      pending.set(challengeId, entry);
      res.status(202).json({ challengeId, email });
    } catch (error) {
      console.error('Signup failed:', error.code);
      res.status(503).json({ error: 'Could not send code. Check backend logs and Gmail settings.' });
    }
  });

  app.post('/api/register/:action', async (req, res) => {
    const { challengeId, code } = req.body || {};
    const entry = pending.get(challengeId);
    if (!entry || Date.now() >= entry.expires) {
      return res.status(410).json({ error: 'Code expired. Go back to sign up and try again.' });
    }
    if (entry.busy) return res.status(409).json({ error: 'Request in progress.' });
    entry.busy = true;
    try {
      if (req.params.action === 'resend') {
        if (Date.now() < entry.resendAt || !allow(req.ip, 30) || !allow(entry.email, 5)) {
          return res.status(429).json({ error: 'Wait 60 seconds between codes. Limit 5 per 15 minutes.' });
        }
        await send(entry);
        return res.json({ sent: true });
      }
      if (req.params.action !== 'verify') return res.sendStatus(404);
      if (entry.code !== code) {
        if (--entry.attempts === 0) pending.delete(challengeId);
        return res.status(400).json({ error: entry.attempts ? 'Incorrect code. Try again.' : 'Too many attempts. Start sign up again.' });
      }
      const approvalStatus = entry.role === 'admin' ? 'pending' : 'approved';
      const [result] = await pool.query(
        `INSERT INTO users
         (full_name, email, password, role, approval_status, email_verified, created_at)
         VALUES (?, ?, ?, ?, ?, 1, NOW())`,
        [entry.name, entry.email, entry.hash, entry.role, approvalStatus]
      );
      pending.delete(challengeId);
      if (entry.role === 'admin') {
        if (mail && adminEmail) {
          await mail.sendMail({
            from: { name: 'UniMate', address: user },
            to: adminEmail,
            subject: 'New UniMate admin registration request',
            text: `A verified admin registration request was submitted by ${entry.name} (${entry.email}). Please review it in the UniMate Admin Requests section.`,
          }).catch((error) => console.error('Could not send Super Admin notification:', error));
        }
        return res.status(201).json({
          pendingAdmin: true,
          message: 'Your email has been verified. Your admin account is pending approval from the Super Admin. You will receive an email when your request is approved or rejected.',
          name: entry.name,
        });
      }
      res.status(201).json({ userId: result.insertId, name: entry.name,
        appToken: signAppToken(result.insertId, entry.email) });
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        pending.delete(challengeId);
        return res.status(409).json({ error: 'Account already exists. Sign in.' });
      }
      console.error('Verification failed:', error.code);
      res.status(503).json({ error: 'Request failed. Please try again.' });
    } finally {
      entry.busy = false;
    }
  });
}
