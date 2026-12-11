package com.flowship.shipment_service.dto;

import java.math.BigDecimal;

public record ShipmentPricingResponse(
        String shipmentId,
        String origin,
        String destination,
        BigDecimal weight,
        String shipmentStatus,
        BigDecimal price,
        String currency,
        String pricingService
) {
}
