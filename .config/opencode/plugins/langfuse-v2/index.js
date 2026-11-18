import { Plugin } from "@opencode/plugin";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { NodeSDK } from "@opentelemetry/sdk-node";

export default Plugin.define({
  id: "langfuse",
  async setup(ctx) {
    const publicKey = process.env.LANGFUSE_PUBLIC_KEY;
    const secretKey = process.env.LANGFUSE_SECRET_KEY;
    const baseUrl = process.env.LANGFUSE_BASEURL ?? "https://cloud.langfuse.com";
    const environment = process.env.LANGFUSE_ENVIRONMENT ?? "development";

    if (!publicKey || !secretKey) {
      console.warn("[langfuse] Missing LANGFUSE_PUBLIC_KEY or LANGFUSE_SECRET_KEY - tracing disabled");
      return;
    }

    const processor = new LangfuseSpanProcessor({
      publicKey,
      secretKey,
      baseUrl,
      environment,
    });
    const sdk = new NodeSDK({
      spanProcessors: [processor],
    });
    sdk.start();
    console.log(`[langfuse] OTEL tracing initialized → ${baseUrl}`);

    const controller = new AbortController();
    void (async () => {
      try {
        for await (const event of ctx.event.subscribe({ signal: controller.signal })) {
          if (event?.type === "session.idle") {
            try {
              await processor.forceFlush();
            } catch (err) {
              console.warn("[langfuse] forceFlush failed", err);
            }
          }
        }
      } catch {
        // aborted on unload
      }
    })();

    return async () => {
      controller.abort();
      try {
        await sdk.shutdown();
      } catch (err) {
        console.warn("[langfuse] shutdown failed", err);
      }
    };
  },
});
