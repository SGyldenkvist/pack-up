import { Router } from 'express';
import db from '../database/connection.js';
import isAuthenticated from '../middleware/isAuthenticated.js';

const router = Router();

router.get('/users/me', isAuthenticated, (req, res) => {
    const userId = req.session.userId;

    const currentUser = db.prepare('SELECT id, name, email, bio, location, created_at FROM users WHERE id = ?').get(userId);
    
    if (!currentUser){
        return res.status(404).send({ data: 'User not found'});
    } 
    res.send({ data: currentUser});
    
});

router.put('/users/me', isAuthenticated, (req, res) => {
    
    const userId = req.session.userId;
    const { name, bio, location } = req.body ?? {};

    if (typeof name !== 'string' || !name.trim()){
        return res.status(400).send({ data: 'Invalid name'});
    }

    if (bio !== null && typeof bio !== 'string'){
        return res.status(400).send({ data: 'Invalid bio'});
    }

    if (location !== null && typeof location !== 'string'){
        return res.status(400).send({data: 'Invalid location'});
    }

    const updateResult = db.prepare('UPDATE users SET name = ?, bio = ?, location = ? WHERE id = ?').run(name.trim(), bio, location, userId);

    if (updateResult.changes === 0) {
        return res.status(404).send({ data: 'User not found'});
    }

    res.status(200).send({ data: 'Profile updated successfully'});

});

router.delete('/users/me', isAuthenticated, (req, res) => {

    const userId = req.session.userId;

    const deleteResult = db.prepare('DELETE FROM users WHERE id = ?').run(userId);

    if (deleteResult.changes === 0) {
        return res.status(404).send({ data: 'User not found'});
    }

    req.session.destroy((err) => {
        if (err) {
            res.clearCookie('connect.sid');
            return res.status(500).send({ data: 'Account deleted, but session cleanup failed'});
        }

        res.clearCookie('connect.sid');

        res.status(200).send({ data: 'Account deleted successfully'});
    });

});

/*
Ansvar: Administrere den enkelte brugers profil.

Mangler:

GET /users/:id
PATCH ...
DELETE
*/

export default router;