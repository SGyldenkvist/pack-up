import { Router } from 'express';
import db from '../database/connection.js';
import isAuthenticated from '../middleware/isAuthenticated.js';
import validateDog from '../util/validateDog.js';

const router = Router();


router.get('/dogs', isAuthenticated, (req, res) => {
    
    const userId = req.session.userId;

    const foundDogs = db.prepare(`
        SELECT id,
                user_id AS userId,
                name,
                breed,
                birth_date AS birthDate,
                gender,
                bio,
                created_at AS createdAt
        FROM dogs
        WHERE user_id = ?
    `).all(userId);

    res.send({ data: foundDogs})

});

router.post('/dogs', isAuthenticated, (req, res) => {
    const userId = req.session.userId;

    const { name, breed, birthDate, gender, bio } = req.body ?? {};

    const validationError = validateDog(req.body ?? {});

    if (validationError) {
        return res.status(400).send({ data: validationError.join('. ')});
    }


    db.prepare('INSERT INTO dogs (user_id, name, breed, birth_date, gender, bio) VALUES (?, ?, ?, ?, ?, ?)')
                .run(userId, name.trim(), breed ?? null, birthDate ?? null, gender ?? null, bio ?? null);

    res.status(201).send({ data: 'Dog was successfully created'});

});

router.put('/dogs/:id', isAuthenticated, (req, res) => {

    const userId = req.session.userId;
    const dogId = Number(req.params.id);

    const { name, breed, birthDate, gender, bio } = req.body ?? {};

    const validationError = validateDog(req.body ?? {});

    if (validationError) {
        return res.status(400).send({ data: validationError.join('. ')});
    }
    
    if (!Number.isInteger(dogId) || dogId <= 0) {
        return res.status(400).send({ data: 'Invalid dog ID'});
    }

    const updateResult = db.prepare('UPDATE dogs SET name = ?, breed = ?, birth_date = ?, gender = ?, bio = ? WHERE id = ? AND user_id = ?')
                        .run(name.trim(), breed ?? null, birthDate ?? null, gender ?? null, bio ?? null, dogId, userId);
          
    if (updateResult.changes === 0) {
        return res.status(404).send({ data: 'Dog not found'});
    }

    res.status(200).send({ data: 'Dog updated successfully'});

});

router.delete('/dogs/:id', isAuthenticated, (req, res) => {
    const userId = req.session.userId;
    const dogId = Number(req.params.id);

    if (!Number.isInteger(dogId) || dogId <= 0) {
        return res.status(400).send({ data: 'Invalid dog ID'});
    }

    const deleteResult = db.prepare('DELETE FROM dogs WHERE id = ? AND user_id = ?').run(dogId, userId);

    if (deleteResult.changes === 0){
        return res.status(404).send({ data: 'Dog not found'});
    }

    res.status(200).send({ data: 'Dog deleted successfully' });

});


export default router;