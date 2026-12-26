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

router.post('/posts/:postId/comments', isAuthenticated, (req, res) => {
    const postId = Number(req.params.postId);
    const userId = req.session.userId;
    const { content } = req.body ?? {};

    if (!Number.isInteger(postId) || postId <=0) {
        return res.status(400).send({ data: 'Invalid post id'});
    }

    if (typeof content !=='string' || !content.trim()) {
        return res.status(400).send({ data: 'Content is required'});
    }

    const foundPost = db.prepare('SELECT id FROM posts WHERE id = ?').get(postId);

    if (!foundPost) {
        return res.status(404).send({ data: 'Post not found' });
    }

    db.prepare(`INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)`).run(postId, userId, content.trim());

    const io = req.app.get('io');

    io.emit('commentChanged', { postId });

    res.status(201).send({ data: 'Comment created successfully'});
});

router.put('/posts/:postId/comments/:commentId', isAuthenticated, (req, res) => {
    
    const postId = Number(req.params.postId);
    const commentId = Number(req.params.commentId);
    const userId = req.session.userId;

    const { content } = req.body ?? {};


    if (!Number.isInteger(postId) || postId <=0) {
        return res.status(400).send({ data: 'Invalid post id'});
    }

    if (!Number.isInteger(commentId) || commentId <=0) {
        return res.status(400).send({ data: 'Invalid comment id'});
    }

    if (typeof content !== 'string' || !content.trim()) {
        return res.status(400).send({data: 'Content is required'});
    }

    const updateResult = db.prepare('UPDATE comments SET content = ? WHERE id = ? AND post_id = ? AND user_id = ?').run(content.trim(), commentId, postId, userId);
    
    if (updateResult.changes === 0){
        return res.status(404).send({ data: 'Comment not found'});
    }

    const io = req.app.get('io');

    io.emit('commentChanged', { postId });

    res.status(200).send({ data: 'Comment updated successfully'});




});

router.delete('/posts/:postId/comments/:commentId', isAuthenticated, (req, res) => {
 
    const postId = Number(req.params.postId);
    const commentId = Number(req.params.commentId);
    const userId = req.session.userId;

    if (!Number.isInteger(postId) || postId <=0) {
        return res.status(400).send({ data: 'Invalid post id'});
    }

    if (!Number.isInteger(commentId) || commentId <=0) {
        return res.status(400).send({ data: 'Invalid comment id'});
    }

    const deleteResult = db.prepare('DELETE FROM comments WHERE id = ? AND post_id = ? AND user_id = ?').run(commentId, postId, userId);
    
    if (deleteResult.changes === 0){
        return res.status(404).send({ data: 'Comment not found'});
    }

    const io = req.app.get('io');

    io.emit('commentChanged', { postId });

    res.status(200).send({ data: 'Comment deleted successfully'});

});


export default router;