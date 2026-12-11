import type { NextFunction, Request, Response } from "express";
import { PricingService } from "../services/pricing.service";

export class PricingController {
  constructor(
    private readonly pricingService: PricingService = new PricingService()
  ) {}

  getTestPricing = (
    _req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    try {
      res.status(200).json(this.pricingService.getTestPricing());
    } catch (error) {
      next(error);
    }
  };

  getPricingById = (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): void => {
    try {
      res.status(200).json(this.pricingService.getPricingById(req.params.id));
    } catch (error) {
      next(error);
    }
  };
}
