import { env } from "../config/env";
import { NotFoundException } from "../exceptions/not-found.exception";
import type { PricingResponse } from "../types/pricing";

export class PricingService {
  getTestPricing(): PricingResponse {
    return {
      service: env.serviceName,
      message: "Pricing service is running",
      price: 79.5,
      currency: "MAD",
    };
  }

  /**
   * Temporary lookup used to exercise centralized exception handling.
   * A repository will replace this in the persistence phase.
   */
  getPricingById(id: string): PricingResponse {
    if (id === "1") {
      return this.getTestPricing();
    }

    throw new NotFoundException("Pricing information not found");
  }
}
