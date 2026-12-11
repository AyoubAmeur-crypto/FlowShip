package com.flowship.shipment_service.service;

import com.flowship.shipment_service.client.PricingClient;
import com.flowship.shipment_service.dto.PricingResponse;
import org.springframework.stereotype.Service;

@Service
public class ShipmentPricingService {

    private final PricingClient pricingClient;

    public ShipmentPricingService(PricingClient pricingClient) {
        this.pricingClient = pricingClient;
    }

    public PricingResponse getPricing() {
        return pricingClient.getTestPricing();
    }
}
