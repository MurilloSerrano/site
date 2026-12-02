import "server-only";

import Anthropic from "@anthropic-ai/sdk";

import { serverEnv } from "@/lib/env.server";
import { ProviderNotConfiguredError, type AIProvider, type AIReply } from "@/services/ai/types";

let client: Anthropic | null = null;

function getClient() {
  const { ANTHROPIC_API_KEY } = serverEnv();
  if (!ANTHROPIC_API_KEY) throw new ProviderNotConfiguredError("anthropic");
  client ??= new Anthropic({ apiKey: ANTHROPIC_API_KEY });
  return client;
}

/**
 * Provedor Claude (SDK oficial da Anthropic). Executa somente no servidor;
 * a chave nunca chega ao navegador.
 */
export const anthropicProvider: AIProvider = {
  id: "anthropic",
  isConfigured: () => Boolean(serverEnv().ANTHROPIC_API_KEY),
  async reply({ system, history, signal }): Promise<AIReply> {
    const { ANTHROPIC_MODEL } = serverEnv();
    const response = await getClient().messages.create(
      {
        model: ANTHROPIC_MODEL,
        max_tokens: 16000,
        system,
        output_config: { effort: "medium" },
        messages: history.map((turn) => ({ role: turn.role, content: turn.content })),
      },
      { signal },
    );

    const text = response.content
      .filter((block): block is Anthropic.TextBlock => block.type === "text")
      .map((block) => block.text)
      .join("\n")
      .trim();

    return {
      text,
      model: response.model,
      usage: { inputTokens: response.usage.input_tokens, outputTokens: response.usage.output_tokens },
      stopReason: response.stop_reason,
    };
  },
};
