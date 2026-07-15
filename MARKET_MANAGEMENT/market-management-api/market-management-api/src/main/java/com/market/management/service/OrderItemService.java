package com.market.management.service;

import java.util.List;

import com.market.management.dto.OrderItemDTO;

public interface OrderItemService {

    /**
     * Save Order Items
     *
     * @param orderId
     * @param orderItems
     */
    void saveOrderItems(Long orderId, List<OrderItemDTO> orderItems);

}