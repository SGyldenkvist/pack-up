function isAuthenticated(req, res, next) {
    if (req.session.userId) {
        return next();
    }

    res.status(401).send({ data: 'You are not logged in'});
}

export default isAuthenticated;