import prisma from "../db/prisma.js";

import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const createUsers = async (req, res) => {
  try {

    console.log(req.user);

    if (req.user.role.name !== "MANAGER") {
      return res.status(403).json({ message: "Only manager can create users" });
    }
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "password must be at least 6 characters" });
    }

    if (role !== "MANAGER" && role !== "SUPPORT" && role !== "USER") {
      return res.status(400).json({ message: "invalid role" });
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return res.status(400).json({ message: "email already exists" });
    }

    const roleData = await prisma.role.findUnique({
      where: { name: role },
    });

    if (!roleData) {
      return res.status(400).json({ message: "role not found in database" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        roleId: roleData.id,
      },
      include: { role: true },
    });

    return res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: { id: user.role.id, name: user.role.name },
      createdAt: user.createdAt,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "register failed" });
  }
};

export const getUsers = async (req, res) => {
  try {
    if (req.user.role.name !== "MANAGER") {
      return res.status(403).json({ message: "Only manager can view users" });
    }

    const users = await prisma.user.findMany({
      include: {
        role: true,
      }
    });

    const result = users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: {
        id: user.role.id,
        name: user.role.name,
      },
      created_at: user.createdAt, // match swagger field name
    }));

    return res.json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to fetch users" });
  }
};