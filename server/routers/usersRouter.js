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

router.patch('/users/me', isAuthenticated, (req, res) => {
    
    const userId = req.session.userId;
    const { name, bio, location } = req.body ?? {};

    if (name !== undefined && (typeof name !== 'string' || !name.trim())){
        return res.status(400).send({ data: 'Invalid name'});
    }

    if (bio !== undefined && bio !== null && typeof bio !== 'string'){
        return res.status(400).send({ data: 'Invalid bio'});
    }

    if (location !== undefined && location !== null && typeof location !== 'string'){
        return res.status(400).send({data: 'Invalid location'});
    }

    const currentUser = db.prepare('SELECT name, bio, location FROM users WHERE id = ?').get(userId);

    if (!currentUser){
        return res.status(404).send({data: 'User not found'});
    }

    const updatedName = name !== undefined ? name.trim() : currentUser.name;
    const updatedBio = bio !== undefined ? bio : currentUser.bio;
    const updatedLocation = location !== undefined ? location : currentUser.location;

    db.prepare('UPDATE users SET name = ?, bio = ?, location = ? WHERE id = ?').run(updatedName, updatedBio, updatedLocation, userId);

    res.status(200).send({ data: 'Profile updated successfully'});

});

/*
Ansvar: Administrere den enkelte brugers profil.

Mangler:

GET /users/:id
PATCH ...
DELETE
*/

export default router;