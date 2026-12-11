import { Router } from "express";
import { PricingController } from "../controllers/pricing.controller";

const pricingController = new PricingController();

export const pricingRoutes = Router();

// Static routes must be registered before parameterized ones.
pricingRoutes.get("/test", pricingController.getTestPricing);
pricingRoutes.get("/:id", pricingController.getPricingById);
