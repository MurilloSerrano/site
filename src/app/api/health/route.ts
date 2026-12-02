import { NextResponse } from "next/server";

import { isDemoMode } from "@/lib/env";
import { providerStatus } from "@/lib/env.server";

export const dynamic = "force-dynamic";

/** Saúde da aplicação: informa apenas se cada provedor está configurado, nunca valores. */
export function GET() {
  return NextResponse.json({
    status: "ok",
    demoMode: isDemoMode(),
    providers: providerStatus(),
  });
}
