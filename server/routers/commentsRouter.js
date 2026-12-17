import { Router } from 'express';
import db from '../database/connection.js';
import isAuthenticated from '../middleware/isAuthenticated.js';

const router = Router();

router.get('/posts/:postId/comments', isAuthenticated, (req, res) => {
    const postId = Number(req.params.postId);

    if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).send({ data: 'Invalid post id'});
    }

    const foundPost = db.prepare('SELECT id FROM posts WHERE id = ?').get(postId);

    if (!foundPost) {
        return res.status(404).send({ data: 'Post not found' });
    }

    const comments = db.prepare(`
        SELECT comments.id,
            comments.post_id AS postId,
            comments.user_id AS userId,
            comments.content,
            comments.created_at AS createdAt,
            users.name AS authorName
        FROM comments
        JOIN users ON comments.user_id = users.id
        WHERE comments.post_id = ?
        ORDER BY comments.created_at ASC
    `).all(postId);
    
    res.send({ data: comments });


});



export default router;