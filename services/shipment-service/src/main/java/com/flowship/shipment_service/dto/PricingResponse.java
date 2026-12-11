package com.flowship.shipment_service.dto;

import java.math.BigDecimal;

public record PricingResponse(
        String service,
        String message,
        BigDecimal price,
        String currency
) {
}
