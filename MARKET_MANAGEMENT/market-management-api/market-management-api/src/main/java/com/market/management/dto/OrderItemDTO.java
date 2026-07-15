package com.market.management.dto;

import java.io.Serializable;
import java.math.BigDecimal;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class OrderItemDTO implements Serializable {


    /**
	 * 
	 */
	private static final long serialVersionUID = 7054485068805806182L;

	private Long id;

    private Long orderId;
    
    private Long productId;

    private String productCode;

    private Long unitId;
    
    private String unitCode;

    private BigDecimal quantity;

    private BigDecimal unitPrice;

    private BigDecimal totalPrice;

    // UI Display Fields
    private String productName;

    private String unitName;

    private String categoryName;

}