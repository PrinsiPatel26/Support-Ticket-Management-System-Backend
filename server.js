import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRouter from './routes/auth.router.js';
import userRouter from './routes/user.router.js';
import ticketsRouter from './routes/tickets.router.js';
import commentsRouter from './routes/comments.router.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());



app.use("/auth",authRouter);
app.use("/users",userRouter);
app.use("/tickets", ticketsRouter);
app.use("/comments",commentsRouter)

app.listen(process.env.PORT, () => {
  console.log(`Server is running on port http://localhost:${process.env.PORT}`);
});