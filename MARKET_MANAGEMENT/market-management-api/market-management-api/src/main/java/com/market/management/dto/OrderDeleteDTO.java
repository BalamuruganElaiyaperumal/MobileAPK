package com.market.management.dto;

import java.io.Serializable;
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
public class OrderDeleteDTO implements Serializable {


    /**
	 * 
	 */
	private static final long serialVersionUID = -7176510493242721315L;

	private Long orderId;

    private List<Long> orderItemIds;

}