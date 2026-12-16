import { Router } from 'express';
import db from '../database/connection.js';
import isAuthenticated from '../middleware/isAuthenticated.js';

const router = Router();

router.get('/posts', isAuthenticated, (req, res) => {

    const posts = db.prepare(`
        SELECT posts.*, users.name AS author_name, categories.name AS category_name
        FROM posts
        JOIN users ON posts.user_id = users.id
        JOIN categories ON posts.category_id = categories.id
        ORDER BY posts.created_at DESC
    `).all();

    const postDogs = db.prepare(`
        SELECT post_dogs.post_id, dogs.*
        FROM post_dogs
        JOIN dogs ON post_dogs.dog_id = dogs.id
    `).all();

    for (const post of posts) {
        post.dogs = postDogs.filter(dog => dog.post_id === post.id);
    }

    res.send({ data: posts});
});



export default router;