import { z } from "zod";

export const wireMessageSchema = z.object({
  role: z.enum(["user", "model"]),
  text: z.string().min(1),
});

export const messagesBodySchema = z.object({
  messages: z.array(wireMessageSchema).min(1).max(400),
});

export type MessagesBody = z.infer<typeof messagesBodySchema>;
