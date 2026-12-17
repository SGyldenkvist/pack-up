import 'dotenv/config';

import express from 'express';
const app = express();

app.use(express.json());

import cors from 'cors';
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));


import helmet from 'helmet';
app.use(helmet());


import session from 'express-session';
app.use(session({
    secret: process.env.SESSION_KEY,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
    }
}));


import { rateLimit } from 'express-rate-limit';
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    ipv6Subnet: 56,
    message: {
        data: 'Too many requests. Please try again later.'
    }
});
app.use(limiter);


const authenticationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    ipv6Subnet: 56,
    message: {
        data: 'Too many login attempts. Please try again later.'
    }
});
app.use('/auth/login', authenticationLimiter);

import sessionRouter from './routers/sessionRouter.js';
app.use(sessionRouter);

import usersRouter from './routers/usersRouter.js';
app.use(usersRouter);

import dogsRouter from './routers/dogsRouter.js';
app.use(dogsRouter);

import categoriesRouter from './routers/categoriesRouter.js';
app.use(categoriesRouter);

import postsRouter from './routers/postsRouter.js';
app.use(postsRouter);

import commentsRouter from './routers/commentsRouter.js';
app.use(commentsRouter); 

app.get('/', (req, res) => {
    res.send({ data: 'PackUp server is running' });
});

app.all("/{*splat}", (req, res) => {
    res.status(404).send({ data: "The route doesn't exist" });
});


const PORT = process.env.PORT ?? 8080;

app.listen(PORT, () => {
    console.log("Server is running on port", PORT);
});