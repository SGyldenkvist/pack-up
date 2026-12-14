import { Router } from 'express';
import isAuthenticated from '../middleware/isAuthenticated.js';

const router = Router();


router.get('/auth/dashboard', isAuthenticated, (req, res) => {
    res.send({ data: 'Welcome to the dashboard. This is protected content, only accessible when logged in.' });
});


export default router;