import { z } from "zod";

export const chatMessageSchema = z.object({
  conversationId: z.string().uuid().optional(),
  message: z.string().trim().min(1, "Digite uma mensagem.").max(8000, "Mensagem muito longa."),
});

export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
