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
public class OrderListDTO  implements Serializable {


	/**
	 * 
	 */
	private static final long serialVersionUID = 115670636089819596L;

	private Long orderId;

	private String orderCode;

	private String orderDate;

	private BigDecimal totalAmount;
	
	  private String userCode;

}
