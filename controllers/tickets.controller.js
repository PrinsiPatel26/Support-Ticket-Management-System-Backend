import prisma from "../db/prisma.js";

export const createTicket = async (req, res) => {
  try {
    const userRole = req.user.role.name;
    if (userRole !== "USER" && userRole !== "MANAGER") {
      return res.status(403).json({ message: "only user and manager can create tickets" });
    }

    const { title, description, priority } = req.body;

    if (!title || title.length < 5) {
      return res.status(400).json({ message: "Title minimum length 5 characters." });
    }

    if (!description || description.length < 10) {
      return res.status(400).json({ message: "Description minimum length: 10 characters." });
    }

    if (priority && priority !== "LOW" && priority !== "MEDIUM" && priority !== "HIGH") {
      return res.status(400).json({ message: "Invalid priority value" });
    }

    const ticket = await prisma.ticket.create({
      data: {
        title,
        description,
        priority: priority,
        createdById: req.user.id,
      },
      include: {
        createdBy: {
          include: { role: true },
        },
        assignedTo: {
          include: { role: true },
        },
      },
    });

    const result = {
      id: ticket.id,
      title: ticket.title,
      description: ticket.description,
      status: ticket.status,
      priority: ticket.priority,
      created_by: {
        id: ticket.createdBy.id,
        name: ticket.createdBy.name,
        email: ticket.createdBy.email,
        role: {
          id: ticket.createdBy.role.id,
          name: ticket.createdBy.role.name,
        },
        created_at: ticket.createdBy.createdAt,
      },
      assigned_to: ticket.assignedTo
        ? {
            id: ticket.assignedTo.id,
            name: ticket.assignedTo.name,
            email: ticket.assignedTo.email,
            role: {
              id: ticket.assignedTo.role.id,
              name: ticket.assignedTo.role.name,
            },
            created_at: ticket.assignedTo.createdAt,
          }
        : null,
      created_at: ticket.createdAt,
    };

    return res.status(201).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to create ticket" });
  }
};


export const getTickets = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role.name;

    
    const tickets = await prisma.ticket.findMany({
      where: userRole === "SUPPORT" ? { assignedToId: userId } : userRole === "USER" ? { createdById: userId } : {},
      include: {
        createdBy: {
          include: { role: true },
        },
        assignedTo: {
          include: { role: true },
        },
      },
      orderBy: { id: "desc" },
    });

    const result = tickets.map((ticket) => ({
      id: ticket.id,
      title: ticket.title,
      description: ticket.description,
      status: ticket.status,
      priority: ticket.priority,
      created_by: {
        id: ticket.createdBy.id,
        name: ticket.createdBy.name,
        email: ticket.createdBy.email,
        role: {
          id: ticket.createdBy.role.id,
          name: ticket.createdBy.role.name,
        },
        created_at: ticket.createdBy.createdAt,
      },
      assigned_to: ticket.assignedTo
        ? {
            id: ticket.assignedTo.id,
            name: ticket.assignedTo.name,
            email: ticket.assignedTo.email,
            role: {
              id: ticket.assignedTo.role.id,
              name: ticket.assignedTo.role.name,
            },
            created_at: ticket.assignedTo.createdAt,
          }
        : null,
      created_at: ticket.createdAt,
    }));

    return res.json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to fetch tickets" });
  }
};

export const assignTicket = async (req, res) => {
  try {
    const ticketId = Number(req.params.id);
    const { userId } = req.body;

    const role = req.user.role.name;
    if (role !== "MANAGER" && role !== "SUPPORT") {
      return res.status(403).json({ message: "Not allowed" });
    }

    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }

    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.role.name === "USER") {
      return res.status(400).json({ message: "Cannot assign ticket to USER" });
    }

    const updatedTicket = await prisma.ticket.update({
      where: { id: ticketId },
      data: { assignedToId: userId },
      include: {
        createdBy: { include: { role: true } },
        assignedTo: { include: { role: true } },
      },
    });

    const result = {
      id: updatedTicket.id,
      title: updatedTicket.title,
      description: updatedTicket.description,
      status: updatedTicket.status,
      priority: updatedTicket.priority,
      created_by: {
        id: updatedTicket.createdBy.id,
        name: updatedTicket.createdBy.name,
        email: updatedTicket.createdBy.email,
        role: {
          id: updatedTicket.createdBy.role.id,
          name: updatedTicket.createdBy.role.name,
        },
        created_at: updatedTicket.createdBy.createdAt,
      },
      assigned_to: {
        id: updatedTicket.assignedTo.id,
        name: updatedTicket.assignedTo.name,
        email: updatedTicket.assignedTo.email,
        role: {
          id: updatedTicket.assignedTo.role.id,
          name: updatedTicket.assignedTo.role.name,
        },
        created_at: updatedTicket.assignedTo.createdAt,
      },
      created_at: updatedTicket.createdAt,
    };

    return res.json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to assign ticket" });
  }
};


export const updateTicketStatus = async (req, res) => {
  try {
    const ticketId = Number(req.params.id);
    const { status } = req.body;

    const role = req.user.role.name;
    if (role !== "MANAGER" && role !== "SUPPORT") {
      return res.status(403).json({ message: "Not allowed" });
    }

    if (!status) {
      return res.status(400).json({ message: "status is required" });
    }

    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    const nextStatus = {
      OPEN: "IN_PROGRESS",
      IN_PROGRESS: "RESOLVED",
      RESOLVED: "CLOSED",
    //   CLOSED: "OPEN",
    };

    // console.log("Current status:", ticket.status);
    // console.log("Requested status:", status);

    if (nextStatus[ticket.status] !== status) {
      return res.status(400).json({ message: "Invalid status change" });
    }

    const updatedTicket = await prisma.ticket.update({
      where: { id: ticketId },
      data: { status },
      include: {
        createdBy: { include: { role: true } },
        assignedTo: { include: { role: true } },
      },
    });

    await prisma.ticketStatusLog.create({
      data: {
        ticketId: ticket.id,
        oldStatus: ticket.status,
        newStatus: status,
        changedBy: req.user.id,
      },
    });

    const result = {
      id: updatedTicket.id,
      title: updatedTicket.title,
      description: updatedTicket.description,
      status: updatedTicket.status,
      priority: updatedTicket.priority,
      created_by: {
        id: updatedTicket.createdBy.id,
        name: updatedTicket.createdBy.name,
        email: updatedTicket.createdBy.email,
        role: {
          id: updatedTicket.createdBy.role.id,
          name: updatedTicket.createdBy.role.name,
        },
        created_at: updatedTicket.createdBy.createdAt,
      },
      assigned_to: updatedTicket.assignedTo
        ? {
            id: updatedTicket.assignedTo.id,
            name: updatedTicket.assignedTo.name,
            email: updatedTicket.assignedTo.email,
            role: {
              id: updatedTicket.assignedTo.role.id,
              name: updatedTicket.assignedTo.role.name,
            },
            created_at: updatedTicket.assignedTo.createdAt,
          }
        : null,
      created_at: updatedTicket.createdAt,
    };

    return res.json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to update status" });
  }
};

export const deleteTicket = async (req, res) => {
  try {
    const ticketId = Number(req.params.id);

    if (req.user.role.name !== "MANAGER") {
      return res.status(403).json({ message: "Only MANAGER can delete tickets" });
    }

    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    await prisma.ticket.delete({
      where: { id: ticketId },
    });

    return res.status(204).json();
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to delete ticket" });
  }
};

export const addComment = async (req, res) => {
  try {
    const ticketId = Number(req.params.id);
    const { comment } = req.body;

    if (!comment || comment.trim() === "") {
      return res.status(400).json({ message: "comment is required" });
    }

    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    const role = req.user.role.name;
    const isOwner = ticket.createdById === req.user.id;
    const isAssigned = ticket.assignedToId === req.user.id;
    const isManager = role === "MANAGER";

    if (!isManager && !isOwner && !isAssigned) {
      return res.status(403).json({ message: "Not allowed to comment" });
    }

    const newComment = await prisma.ticketComment.create({
      data: {
        comment,
        ticketId,
        userId: req.user.id,
      },
      include: {
        user: { include: { role: true } },
      },
    });

    return res.status(201).json({
      id: newComment.id,
      comment: newComment.comment,
      user: {
        id: newComment.user.id,
        name: newComment.user.name,
        email: newComment.user.email,
        role: {
          id: newComment.user.role.id,
          name: newComment.user.role.name,
        },
        created_at: newComment.user.createdAt,
      },
      created_at: newComment.createdAt,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to add comment" });
  }
};

export const getComments = async (req, res) => {
  try {
    const ticketId = Number(req.params.id);

    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    const role = req.user.role.name;
    const isOwner = ticket.createdById === req.user.id;
    const isAssigned = ticket.assignedToId === req.user.id;
    const isManager = role === "MANAGER";

    if (!isManager && !isOwner && !isAssigned) {
      return res.status(403).json({ message: "Not allowed to view comments" });
    }

    const comments = await prisma.ticketComment.findMany({
      where: { ticketId },
      include: {
        user: { include: { role: true } },
      },
      orderBy: { id: "asc" },
    });

    const result = comments.map((c) => ({
      id: c.id,
      comment: c.comment,
      user: {
        id: c.user.id,
        name: c.user.name,
        email: c.user.email,
        role: {
          id: c.user.role.id,
          name: c.user.role.name,
        },
        created_at: c.user.createdAt,
      },
      created_at: c.createdAt,
    }));

    return res.json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to fetch comments" });
  }
};

export const editComment = async (req, res) => {
  try {
    const commentId = Number(req.params.id);
    const { comment } = req.body;

    if (!comment || comment.trim() === "") {
      return res.status(400).json({ message: "comment is required" });
    }

    const oldComment = await prisma.ticketComment.findUnique({
      where: { id: commentId },
      include: { user: true },
    });

    if (!oldComment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const isOwner = oldComment.userId === req.user.id;
    const isManager = req.user.role.name === "MANAGER";

    if (!isOwner && !isManager) {
      return res.status(403).json({ message: "Not allowed to edit comment" });
    }

    const updated = await prisma.ticketComment.update({
      where: { id: commentId },
      data: { comment },
      include: {
        user: { include: { role: true } },
      },
    });

    return res.json({
      id: updated.id,
      comment: updated.comment,
      user: {
        id: updated.user.id,
        name: updated.user.name,
        email: updated.user.email,
        role: {
          id: updated.user.role.id,
          name: updated.user.role.name,
        },
        created_at: updated.user.createdAt,
      },
      created_at: updated.createdAt,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to edit comment" });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const commentId = Number(req.params.id);

    const comment = await prisma.ticketComment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const isOwner = comment.userId === req.user.id;
    const isManager = req.user.role.name === "MANAGER";

    if (!isOwner && !isManager) {
      return res.status(403).json({ message: "Not allowed to delete comment" });
    }

    await prisma.ticketComment.delete({
      where: { id: commentId },
    });

    return res.status(204).send();
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to delete comment" });
  }
};