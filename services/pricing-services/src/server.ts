import { app } from "./app";
import { env } from "./config/env";
import { startEureka, stopEureka } from "./config/eureka";

const server = app.listen(env.port, "127.0.0.1", () => {
  console.log(`Pricing Service running on ${env.port}`);
  startEureka();
});

let shuttingDown = false;

async function shutdown(): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;

  await stopEureka();
  server.close((error) => {
    if (error) {
      console.error("Pricing Service shutdown failed", error);
      process.exitCode = 1;
    }
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
