package com.flowship.shipment_service.service;

import com.flowship.shipment_service.client.PricingClient;
import com.flowship.shipment_service.dto.PricingResponse;
import com.flowship.shipment_service.dto.ShipmentPricingResponse;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class ShipmentQuoteService {

    private final PricingClient pricingClient;

    public ShipmentQuoteService(PricingClient pricingClient) {
        this.pricingClient = pricingClient;
    }

    public ShipmentPricingResponse getShipmentQuote() {
        PricingResponse pricing = pricingClient.getTestPricing();

        return new ShipmentPricingResponse(
                "SHP-001",
                "Fes",
                "Casablanca",
                new BigDecimal("4.5"),
                "CREATED",
                pricing.price(),
                pricing.currency(),
                pricing.service()
        );
    }
}
