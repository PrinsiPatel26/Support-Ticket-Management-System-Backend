import express from "express";
import { deleteComment, editComment } from "../controllers/tickets.controller.js";
import middleware from "../middleware/middleware.js";

const commentsRouter = express.Router();


commentsRouter.patch("/:id",middleware,editComment)
commentsRouter.delete("/:id",middleware,deleteComment)

export default commentsRouter;