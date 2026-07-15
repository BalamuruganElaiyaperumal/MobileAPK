package com.market.management.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.market.management.common.BaseDTO;
import com.market.management.dto.OrderDTO;
import com.market.management.dto.OrderDeleteDTO;
import com.market.management.dto.OrderListDTO;
import com.market.management.service.OrderService;

import lombok.extern.log4j.Log4j2;

@Log4j2
@RestController
@RequestMapping("/orders")
public class OrderController {

	@Autowired
	private OrderService orderService;

	/**
	 * Save / Update Order
	 *
	 * @param orderDTO
	 * @return
	 */
	@PostMapping("/save")
	public BaseDTO saveAndUpdate(@RequestBody OrderDTO orderDTO) {

		log.info("saveAndUpdate() - START");

		BaseDTO baseDTO = orderService.saveAndUpdate(orderDTO);

		log.info("saveAndUpdate() - END");

		return baseDTO;
	}
	
	/**
	 * @param orderDeleteDTO
	 * @return
	 */
	@PostMapping("/delete")
	public BaseDTO deleteOrder(@RequestBody OrderDeleteDTO orderDeleteDTO) {

	    log.info("deleteOrder() - START");

	    BaseDTO baseDTO = orderService.deleteOrder(orderDeleteDTO);

	    log.info("deleteOrder() - END");

	    return baseDTO;
	}
	
	@PostMapping("/list")
	public BaseDTO getOrderList(@RequestBody OrderListDTO orderListDTO) {

		log.info("getOrderList() - START");

		BaseDTO baseDTO = orderService.getOrderList(orderListDTO);

		log.info("getOrderList() - END");

		return baseDTO;
	}
	
	
	/**
	 * @return
	 */
	@PostMapping("/warehouse/list")
	public BaseDTO getWarehouseOrderList() {

	    log.info("getWarehouseOrderList() - START");

	    BaseDTO baseDTO = orderService.getWarehouseOrderList();

	    log.info("getWarehouseOrderList() - END");

	    return baseDTO;
	}
	
	/**
	 * Confirm Order
	 *
	 * @param orderDTO
	 * @return
	 */
	@PostMapping("/confirm")
	public BaseDTO confirmOrder(@RequestBody OrderDTO orderDTO) {

		log.info("confirmOrder() - START");

		BaseDTO baseDTO = orderService.confirmOrder(orderDTO);

		log.info("confirmOrder() - END");

		return baseDTO;
	}
	
	/**
	 * Deliver Order
	 *
	 * @param orderDTO
	 * @return
	 */
	@PostMapping("/deliver")
	public BaseDTO deliverOrder(@RequestBody OrderDTO orderDTO) {

		log.info("deliverOrder() - START");

		BaseDTO baseDTO = orderService.deliverOrder(orderDTO);

		log.info("deliverOrder() - END");

		return baseDTO;
	}

	
	/**
	 * Warehouse - All Delivered Orders
	 *
	 * @return
	 */
	@PostMapping("/warehouse/deliveredlist")
	public BaseDTO getWarehouseDeliveredOrders() {

		log.info("getWarehouseDeliveredOrders() - START");

		BaseDTO baseDTO = orderService.getWarehouseDeliveredOrders();

		log.info("getWarehouseDeliveredOrders() - END");

		return baseDTO;
	}

	/**
	 * Shop - Own Delivered Orders
	 *
	 * @param orderListDTO
	 * @return
	 */
	@PostMapping("/shop/deliveredlist")
	public BaseDTO getShopDeliveredOrders(@RequestBody OrderListDTO orderListDTO) {

		log.info("getShopDeliveredOrders() - START");

		BaseDTO baseDTO = orderService.getShopDeliveredOrders(orderListDTO);

		log.info("getShopDeliveredOrders() - END");

		return baseDTO;
	}

}