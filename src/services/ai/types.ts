/**
 * Contrato de provedor de IA. A aplicação depende desta interface, não do
 * SDK de um fornecedor específico — permite trocar ou somar provedores.
 */
export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AIReply {
  text: string;
  model: string;
  usage: { inputTokens: number; outputTokens: number };
  stopReason: string | null;
}

export interface AIProvider {
  readonly id: string;
  isConfigured(): boolean;
  reply(input: { system: string; history: ChatTurn[]; signal?: AbortSignal }): Promise<AIReply>;
}

export class ProviderNotConfiguredError extends Error {
  constructor(provider: string) {
    super(`Provedor "${provider}" não configurado. Defina as credenciais no servidor (.env.local).`);
    this.name = "ProviderNotConfiguredError";
  }
}
