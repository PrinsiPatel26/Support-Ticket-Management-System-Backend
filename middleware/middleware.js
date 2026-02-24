import jwt from "jsonwebtoken";
import prisma from "../db/prisma.js";

const middleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ message: "token is missing" });
    }



    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "token is missing" });
    }

    const data = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: data.id },
      include: { role: true }
    });

    if (!user) {
      return res.status(401).json({ message: "user not found" });
    }

    req.user = user;
    next();

  } catch (error) {
    console.log(error);
    return res.status(401).json({ message: "Invalid token" });
  }
};

export default middleware;