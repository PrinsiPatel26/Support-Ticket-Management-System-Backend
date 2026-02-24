import express from 'express';
import { createUsers, getUsers } from '../controllers/user.contoller.js';
import middleware from '../middleware/middleware.js';

const userRouter = express.Router();

userRouter.post("/",middleware,createUsers);
userRouter.get("/",middleware,getUsers);

export default userRouter;