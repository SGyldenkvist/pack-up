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




export default router;