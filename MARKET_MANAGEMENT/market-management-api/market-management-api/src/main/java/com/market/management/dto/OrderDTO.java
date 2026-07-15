package com.market.management.dto;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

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
public class OrderDTO implements Serializable {


    /**
	 * 
	 */
	private static final long serialVersionUID = 7123095687264265339L;

	private Long id;

    private String orderNo;

    private String userCode;

    private LocalDateTime orderDate;

    private String status;

    private BigDecimal totalPrice;

    private Long createdBy;

    private Long modifiedBy;

    private Long version;

    private List<OrderItemDTO> orderItems;
    
    private String businessName;

}
