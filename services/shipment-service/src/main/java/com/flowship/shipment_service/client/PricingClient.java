package com.flowship.shipment_service.client;

import com.flowship.shipment_service.dto.PricingResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;

@FeignClient(name = "PRICING-SERVICE")
public interface PricingClient {

    @GetMapping("/pricing/test")
    PricingResponse getTestPricing();
}
