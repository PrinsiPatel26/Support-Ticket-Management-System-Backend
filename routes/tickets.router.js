import express from "express";


import { addComment, assignTicket, createTicket, deleteComment, deleteTicket, editComment, getComments, getTickets, updateTicketStatus } from "../controllers/tickets.controller.js";
import middleware from "../middleware/middleware.js";

const ticketsRouter = express.Router();

ticketsRouter.post("/", middleware, createTicket);
ticketsRouter.get("/", middleware, getTickets);
ticketsRouter.patch("/:id/assign", middleware, assignTicket);
ticketsRouter.patch("/:id/status", middleware, updateTicketStatus);
ticketsRouter.delete("/:id", middleware,deleteTicket);
ticketsRouter.get("/:id/comments", middleware, getComments);
ticketsRouter.post("/:id/comments",middleware,addComment)

export default ticketsRouter;