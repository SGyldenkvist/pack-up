import { Router } from 'express';
import db from '../database/connection.js';
import isAuthenticated from '../middleware/isAuthenticated.js';

const router = Router();

// GET, POST, PUT, DELETE

router.get('/dogs', isAuthenticated, (req, res) => {
    
    const userId = req.session.userId;

    const foundDogs = db.prepare('SELECT * FROM dogs WHERE user_id = ?').all(userId);

    res.send({ data: foundDogs})

});

router.post('/dogs', isAuthenticated, (req, res) => {
    const userId = req.session.userId;

    const { name, breed, birth_date, gender, bio } = req.body ?? {};

    if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).send({ data: 'Name is required'});
    }

    if (breed != null && typeof breed !== 'string') {
        return res.status(400).send({ data: 'Invalid breed'});
    }

    if (birth_date != null && typeof birth_date !== 'string') {
        return res.status(400).send({ data: 'Invalid birth date'});
    }

    if (gender != null && typeof gender !== 'string') {
        return res.status(400).send({ data: 'Invalid gender'});
    }

    if ( bio != null && typeof bio !== 'string') {
        return res.status(400).send({ data: 'Invalid bio'});
    }


    db.prepare('INSERT INTO dogs (user_id, name, breed, birth_date, gender, bio) VALUES (?, ?, ?, ?, ?, ?)')
    .run(userId, name.trim(), breed ?? null, birth_date ?? null, gender ?? null, bio ?? null);
    
    res.status(201).send({ data: 'Dog was successfully created'});

});




export default router;