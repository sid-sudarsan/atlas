import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import { hasAtlas, run } from "./atlas.ts";

export default function (omp: ExtensionAPI) {
  const active = new Map<string, string>();
  omp.on("before_agent_start", async (event, ctx) => {
    const session_id = ctx.sessionManager.getSessionId();
    // Retries and queued input can prepare another prompt before the same loop ends.
    if (event.reason !== "prompt" || active.has(session_id) || !hasAtlas(ctx.cwd)) return;
    active.set(session_id, ctx.cwd);
    await run("start", { cwd: ctx.cwd, session_id, prompt: event.prompt, agent: "OMP" });
  });
  omp.on("agent_end", async (_event, ctx) => {
    const session_id = ctx.sessionManager.getSessionId();
    const cwd = active.get(session_id);
    if (!cwd) return;
    active.delete(session_id);
    await run("stop", { cwd, session_id });
  });
}
