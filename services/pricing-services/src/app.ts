import express from "express";
import { env } from "./config/env";
import { NotFoundException } from "./exceptions/not-found.exception";
import { errorMiddleware } from "./middleware/error.middleware";
import { pricingRoutes } from "./routes/pricing.routes";

export const app = express();

// Middleware order matters: parsers -> routes -> 404 -> error handler.
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "UP",
    service: env.serviceName,
  });
});

app.use("/pricing", pricingRoutes);

// Fallback 404 for unknown routes, forwarded to the centralized handler.
app.use((req, _res, next) => {
  next(new NotFoundException(`Route ${req.method} ${req.originalUrl} not found`));
});

app.use(errorMiddleware);
