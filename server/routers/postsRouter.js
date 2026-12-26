import { Router } from 'express';
import db from '../database/connection.js';
import isAuthenticated from '../middleware/isAuthenticated.js';
import validatePost from '../util/validatePost.js';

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

  
    const validationError = validatePost(req.body ?? {}) ?? [];

    if (typeof startAt === 'string' && Date.parse(startAt) < Date.now()) {
        validationError.push('Start date connot be in the past');
    }

    if (validationError.length > 0) {
        return res.status(400).send({ data: validationError.join('. ')});
    }


    const foundCategory = db.prepare('SELECT id FROM categories WHERE id = ?').get(categoryId);

    if (!foundCategory){
        return res.status(400).send({ data: 'Category not found'});
    }

    const ownedDogs = db.prepare('SELECT id FROM dogs WHERE user_id = ?').all(userId);

    const ownedDogIds = ownedDogs.map(dog => dog.id);

    if (!dogIds.every(dogId => ownedDogIds.includes(dogId))) {
        return res.status(403).send({ data: 'You can only select your own dogs'});
    }



    db.exec('BEGIN');

    try {

        const insertResult = db.prepare(`
            INSERT INTO posts (
                user_id,
                category_id,
                title,
                description,
                location,
                start_at,
                end_at
                ) 
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `).run(userId, categoryId, title.trim(), description.trim(), location.trim(), startAt ?? null, endAt ?? null); 

        const postId = insertResult.lastInsertRowid;

        const insertPostDog = db.prepare('INSERT INTO post_dogs (post_id, dog_id) VALUES (?, ?)');
        
        for (const dogId of dogIds) {
            insertPostDog.run(postId, dogId)
        };

        db.exec('COMMIT');

    } catch (error) {

        db.exec('ROLLBACK');

        console.error(error);

        return res.status(500).send({ data: 'Unable to create post'});
    }

    res.status(201).send({ data: 'Post created successfully'});

});

router.put('/posts/:id', isAuthenticated, (req, res) => {

    const userId = req.session.userId;
    const postId = Number(req.params.id);

    const { categoryId, title, description, location, startAt, endAt, dogIds } = req.body ?? {};

    if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).send({ data: 'Invalid post Id'});
    }

    const foundPost = db.prepare('SELECT id FROM posts WHERE id = ? AND user_id = ?').get(postId, userId);

    if (!foundPost) {
        return res.status(404).send({ data: 'Post not found'});
    }

    const validationError = validatePost(req.body ?? {});

    if (validationError) {
        return res.status(400).send({ data: validationError.join('. ')});
    }

    const foundCategory = db.prepare('SELECT id FROM categories WHERE id = ?').get(categoryId);

    if (!foundCategory){
        return res.status(400).send({ data: 'Category not found'});
    }

    const ownedDogs = db.prepare('SELECT id FROM dogs WHERE user_id = ?').all(userId);

    const ownedDogIds = ownedDogs.map(dog => dog.id);

    if (!dogIds.every(dogId => ownedDogIds.includes(dogId))) {
        return res.status(403).send({ data: 'You can only select your own dogs'});
    }

    db.exec('BEGIN');

    try {

        db.prepare(`
            UPDATE posts
            SET category_id = ?,
                title = ?,
                description = ?,
                location = ?,
                start_at = ?,
                end_at = ?
            WHERE id = ? AND user_id = ?
            `).run(categoryId, title.trim(), description.trim(), location.trim(), startAt ?? null, endAt ?? null, postId, userId); 

        db.prepare('DELETE FROM post_dogs WHERE post_id = ?').run(postId);

        const insertPostDog = db.prepare('INSERT INTO post_dogs (post_id, dog_id) VALUES (?, ?)');
        
        for (const dogId of dogIds) {
            insertPostDog.run(postId, dogId)
        };

        db.exec('COMMIT');

    } catch (error) {

        db.exec('ROLLBACK');

        console.error(error);

        return res.status(500).send({ data: 'Unable to update post'});
    }

    res.status(200).send({ data: 'Post updated successfully'});

});


router.delete('/posts/:id', isAuthenticated, (req, res) => {

    const userId = req.session.userId;
    const postId = Number(req.params.id);

    if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).send({ data: 'Invalid post Id'});
    }

    const deleteResult = db.prepare('DELETE FROM posts WHERE id = ? AND user_id = ?').run(postId, userId);

    if (deleteResult.changes === 0){
        return res.status(404).send({ data: 'Post not found'});
    }

    return res.status(200).send({ data: 'Post deleted successfully'});
});





export default router;