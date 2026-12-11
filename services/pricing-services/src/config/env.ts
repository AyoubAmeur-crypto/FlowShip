import dotenv from "dotenv";

dotenv.config();

const DEFAULT_PORT = 3001;
const DEFAULT_SERVICE_NAME = "pricing-service";

function parsePort(rawPort: string | undefined): number {
  if (rawPort === undefined || rawPort.trim() === "") {
    return DEFAULT_PORT;
  }

  const port = Number(rawPort);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(
      `Invalid PORT "${rawPort}": expected an integer between 1 and 65535`
    );
  }

  return port;
}

export const env = {
  port: parsePort(process.env.PORT),
  serviceName: process.env.SERVICE_NAME?.trim() || DEFAULT_SERVICE_NAME,
  eureka: {
    url: process.env.EUREKA_URL?.trim() || "http://localhost:8761/eureka",
    appName: process.env.EUREKA_APP_NAME?.trim().toUpperCase() || "PRICING-SERVICE",
    host: process.env.EUREKA_HOST?.trim() || "127.0.0.1",
    ip: process.env.EUREKA_IP?.trim() || "127.0.0.1",
  },
} as const;
