import { Router } from 'express';
import db from '../database/connection.js';
import isAuthenticated from '../middleware/isAuthenticated.js';

const router = Router();

router.get('/categories', isAuthenticated, (req, res) => {
    const categories = db.prepare('SELECT * FROM categories').all();

    res.send({ data: categories});

});


export default router;