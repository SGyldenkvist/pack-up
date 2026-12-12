import { Router } from 'express';

const router = Router();

function isAuthenticated(req, res, next) {
    if (req.session.userId) {
        return next();
    }

    res.status(401).send({ data: 'You are not logged in'});
}

router.get('/auth/dashboard', isAuthenticated, (req, res) => {
    res.send({ data: 'Welcome to the dashboard. This is protected content, only accessible when logged in.' });
});


export default router;