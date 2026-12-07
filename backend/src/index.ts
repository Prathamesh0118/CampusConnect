import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
import authRouter from "./routes/auth";
import eventRouter from "./routes/events";
import recommendationsRouter from "./routes/recommendations";

dotenv.config();

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

app.use((req, _res, next) => {
  // attach prisma client for simple demo; in larger apps use DI
  (req as any).prisma = prisma;
  next();
});

app.use("/api/auth", authRouter);
app.use("/api/events", eventRouter);
app.use("/api/recommendations", recommendationsRouter);

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`CampusConnect backend running on http://localhost:${PORT}`);
});

