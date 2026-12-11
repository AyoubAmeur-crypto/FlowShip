export interface PricingResponse {
  service: string;
  message: string;
  price: number;
  currency: string;
}

export interface ErrorResponse {
  status: number;
  error: string;
  message: string;
  timestamp: string;
  path?: string;
}
