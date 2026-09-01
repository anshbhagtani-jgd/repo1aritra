import { Router } from "express";
import { query } from "../db/pool.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { chatWithAritra, isLLMEnabled } from "../services/llm.js";

export const chatRouter = Router();
chatRouter.use(requireAuth);

chatRouter.get("/status", (_req, res) => {
  res.json({ llmEnabled: isLLMEnabled() });
});

chatRouter.get("/history", async (req, res) => {
  const scope = (req.query.scope as string) === "bubble" ? "bubble" : "ask";
  const rows = (
    await query(
      "SELECT role, text, sources, mode, created_at FROM chat_messages WHERE user_id=$1 AND scope=$2 ORDER BY created_at ASC",
      [req.user!.id, scope]
    )
  ).rows;
  res.json({ messages: rows });
});

chatRouter.post("/send", async (req, res) => {
  const { message, scope } = req.body || {};
  const scopeVal = scope === "bubble" ? "bubble" : "ask";
  if (!message || !String(message).trim()) {
    return res.status(400).json({ error: "Message required." });
  }
  const text = String(message).trim();
  await query(
    "INSERT INTO chat_messages (user_id, scope, role, text) VALUES ($1,$2,'user',$3)",
    [req.user!.id, scopeVal, text]
  );
  const reply = await chatWithAritra(text);
  await query(
    "INSERT INTO chat_messages (user_id, scope, role, text, sources, mode) VALUES ($1,$2,'aritra',$3,$4,$5)",
    [req.user!.id, scopeVal, reply.text, JSON.stringify(reply.sources), reply.mode]
  );
  res.json(reply);
});
