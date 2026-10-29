import handler from "./.open-next/worker.js";

export { DOQueueHandler, DOShardedTagCache } from "./.open-next/worker.js";

export default {
  async fetch(
    request: Request,
    env: CloudflareEnv,
    ctx: ExecutionContext,
  ): Promise<Response> {
    const started = Date.now();

    try {
      return await handler.fetch(request, env, ctx);
    } catch (error) {
      const url = new URL(request.url);

      const details = {
        path: url.pathname,
        method: request.method,
        cfRay: request.headers.get("cf-ray"),
        country: request.cf?.country,
        colo: request.cf?.colo,
        userAgent: request.headers.get("user-agent"),
        durationMs: Date.now() - started,
        name: error instanceof Error ? error.name : typeof error,
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        cause:
          error instanceof Error && error.cause instanceof Error
            ? {
                name: error.cause.name,
                message: error.cause.message,
                stack: error.cause.stack,
              }
            : undefined,
      };

      console.error("[Worker Unhandled Exception]", details);

      throw error;
    }
  },
} satisfies ExportedHandler<CloudflareEnv>;
