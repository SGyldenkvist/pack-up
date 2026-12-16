import { Router } from 'express';
import { hashPassword, comparePassword } from '../util/passwordUtil.js';
import db from '../database/connection.js';
import { sendWelcomeEmail } from '../util/emailUtil.js';

const router = Router();

// ===== Signup =====

router.post('/auth/signup', async (req, res) => {
    const { email, password, name } = req.body ?? {};

    if (typeof email !== 'string' || !email || typeof password !== 'string' || !password || typeof name !== 'string' || !name.trim()) {
        return res.status(400).send({ data: 'Email, password and name are required' });
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).send({ data: 'Invalid email address' });
    }

    if (password.length < 8) {
        return res.status(400).send({ data: 'Password must contain at least 8 characters' });
    }

    if (Buffer.byteLength(password, 'utf8') > 72) {
        return res.status(400).send({ data: 'Password is too long' });
    }

    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
        return res.status(409).send({ data: 'Email is already registered'});
    }

    const passwordHash = await hashPassword(password);
    
    db.prepare('INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)').run(email, passwordHash, name.trim());

    sendWelcomeEmail(email).catch((error) => {
        console.error('Failed to send welcome email: ', error.message);
    });

    
    res.status(201).send({ data: 'Account created successfully'});

})


// ===== Login ===== 

router.post('/auth/login', async (req, res) => {
    const { email, password } = req.body ?? {};

    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
        return res.status(400).send({ data: 'Email and password are required' });
    }

    if (Buffer.byteLength(password, 'utf8') > 72) {
        return res.status(401).send({ data: 'Invalid email or password' });
    }

    const foundUser = db.prepare('SELECT id, password_hash AS passwordHash FROM users WHERE email = ?').get(email);
    if (!foundUser){
        return res.status(401).send({ data: 'Invalid email or password'});
    }

    const isPasswordValid = await comparePassword(password, foundUser.passwordHash);
    if (!isPasswordValid){
        return res.status(401).send({
            data: 'Invalid email or password'
        });
    }

    req.session.regenerate((err) => {
        if (err) {
            return res.status(500).send({ data: 'Login failed'});
        }

        req.session.userId = foundUser.id;

        res.send({ data: 'Login successful' });
    });

});


// ===== Logout =====

router.post('/auth/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).send({ data: 'Logout failed'})
        }

        res.clearCookie('connect.sid');

        res.send({ data: 'Logout successful'});
    });
});

// ====== Session status ======

router.get('/auth/status', (req, res) => {
    if (!req.session.userId) {
        return res.send({ data: { isAuthenticated: false }});
    }

    res.send({ data: { isAuthenticated: true }});
});


export default router;