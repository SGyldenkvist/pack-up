import { Router } from 'express';
import db from '../database/connection.js';
import isAuthenticated from '../middleware/isAuthenticated.js';

const router = Router();

router.get('/posts', isAuthenticated, (req, res) => {

    const posts = db.prepare(`
        SELECT 
            posts.id, 
            posts.user_id AS userId, 
            posts.category_id AS categoryId,
            posts.title,
            posts.description,
            posts.location,
            posts.start_at AS startAt,
            posts.end_at AS endAt,
            posts.created_at AS createdAt,
            users.name AS authorName,
            categories.name AS categoryName
        FROM posts
        JOIN users ON posts.user_id = users.id
        JOIN categories ON posts.category_id = categories.id
        ORDER BY posts.created_at DESC
    `).all();

    const postDogs = db.prepare(`
        SELECT post_dogs.post_id AS postId,
               dogs.id,
               dogs.user_id AS userId,
               dogs.name,
               dogs.breed,
               dogs.birth_date AS birthDate,
               dogs.gender,
               dogs.bio, 
               dogs.created_at AS createdAt 
        FROM post_dogs
        JOIN dogs ON post_dogs.dog_id = dogs.id
    `).all();

    for (const post of posts) {
        post.dogs = postDogs.filter(dog => dog.postId === post.id);
    }

    res.send({ data: posts});
});


router.post('/posts', isAuthenticated, (req, res) => {

    const userId = req.session.userId;

    const { categoryId, title, description, location, startAt, endAt, dogIds } = req.body ?? {};


});




export default router;