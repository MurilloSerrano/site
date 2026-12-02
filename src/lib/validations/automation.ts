import { z } from "zod";

export const automationSchema = z.object({
  name: z.string().trim().min(3).max(120),
  description: z.string().trim().max(1000).default(""),
  tools: z.array(z.string().min(1)).max(20).default([]),
  requiresApproval: z.boolean().default(true),
  n8nWorkflowId: z.string().trim().max(120).optional(),
});

export const approvalDecisionSchema = z.object({
  approvalId: z.string().uuid(),
  decision: z.enum(["approved", "rejected"]),
  reason: z.string().trim().max(1000).optional(),
});

export type AutomationInput = z.infer<typeof automationSchema>;
export type ApprovalDecisionInput = z.infer<typeof approvalDecisionSchema>;
