package com.flowship.shipment_service.controller;

import com.flowship.shipment_service.dto.PricingResponse;
import com.flowship.shipment_service.dto.ShipmentPricingResponse;
import com.flowship.shipment_service.service.ShipmentPricingService;
import com.flowship.shipment_service.service.ShipmentQuoteService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ShipmentTestController {

    private final ShipmentPricingService shipmentPricingService;
    private final ShipmentQuoteService shipmentQuoteService;

    public ShipmentTestController(
            ShipmentPricingService shipmentPricingService,
            ShipmentQuoteService shipmentQuoteService
    ) {
        this.shipmentPricingService = shipmentPricingService;
        this.shipmentQuoteService = shipmentQuoteService;
    }

    @GetMapping("/shipment/test/pricing")
    public PricingResponse getPricing() {
        return shipmentPricingService.getPricing();
    }

    @GetMapping("/shipment/test/quote")
    public ShipmentPricingResponse getQuote() {
        return shipmentQuoteService.getShipmentQuote();
    }
}
