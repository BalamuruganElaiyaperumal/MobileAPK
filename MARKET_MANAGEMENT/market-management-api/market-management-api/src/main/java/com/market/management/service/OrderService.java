package com.market.management.service;

import com.market.management.common.BaseDTO;
import com.market.management.dto.OrderDTO;
import com.market.management.dto.OrderDeleteDTO;
import com.market.management.dto.OrderListDTO;

public interface OrderService {

    /**
     * Save / Update Order
     *
     * @param orderDTO
     * @return
     */
    BaseDTO saveAndUpdate(OrderDTO orderDTO);

	/**
	 * @param orderDeleteDTO
	 * @return
	 */
	BaseDTO deleteOrder(OrderDeleteDTO orderDeleteDTO);
	
	
	/**
	 * @param orderListDTO
	 * @return
	 */
	BaseDTO getOrderList(OrderListDTO orderListDTO);
	
	
	/**
	 * @return
	 */
	BaseDTO getWarehouseOrderList();

	
	/**
	 * @param orderDTO
	 * @return
	 */
	BaseDTO confirmOrder(OrderDTO orderDTO);
 
	
	
	/**
	 * Deliver Order
	 *
	 * @param orderDTO
	 * @return
	 */
	BaseDTO deliverOrder(OrderDTO orderDTO);
	
	
	/**
	 * Warehouse - Get All Delivered Orders
	 *
	 * @return
	 */
	BaseDTO getWarehouseDeliveredOrders();


	/**
	 * Shop - Get Delivered Orders
	 *
	 * @param orderListDTO
	 * @return
	 */
	BaseDTO getShopDeliveredOrders(OrderListDTO orderListDTO);
}