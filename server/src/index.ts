import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { authRouter } from "./routes/auth.js";
import { learnerRouter } from "./routes/learner.js";
import { leadershipRouter } from "./routes/leadership.js";
import { adminRouter } from "./routes/admin.js";
import { dictionaryRouter } from "./routes/dictionary.js";
import { chatRouter } from "./routes/chat.js";

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRouter);
app.use("/api/learner", learnerRouter);
app.use("/api/leadership", leadershipRouter);
app.use("/api/admin", adminRouter);
app.use("/api/dictionary", dictionaryRouter);
app.use("/api/chat", chatRouter);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Something went wrong." });
});

app.listen(PORT, () => {
  console.log(`Aritra server listening on :${PORT}`);
});
