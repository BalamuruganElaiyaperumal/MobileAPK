package com.market.management.service.impl;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.market.management.common.BaseDTO;
import com.market.management.common.ResponseBuilder;
import com.market.management.common.service.MessageService;
import com.market.management.dto.OrderDTO;
import com.market.management.dto.OrderDeleteDTO;
import com.market.management.dto.OrderItemDTO;
import com.market.management.dto.OrderListDTO;
import com.market.management.exception.MarketManagementException;
import com.market.management.model.Order;
import com.market.management.model.OrderItem;
import com.market.management.model.Product;
import com.market.management.model.Unit;
import com.market.management.model.User;
import com.market.management.repository.OrderItemRepository;
import com.market.management.repository.OrderRepository;
import com.market.management.repository.ProductRepository;
import com.market.management.repository.ProductUnitRepository;
import com.market.management.repository.UnitRepository;
import com.market.management.repository.UserRepository;
import com.market.management.service.OrderService;

import io.micrometer.common.util.StringUtils;
import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
@Transactional
public class OrderServiceImpl implements OrderService {

	@Autowired
	private OrderRepository orderRepository;

	@Autowired
	private OrderItemRepository orderItemRepository;

	@Autowired
	private ProductRepository productRepository;

	@Autowired
	private UnitRepository unitRepository;

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private MessageService messageService;

	@Autowired
	private ProductUnitRepository productUnitRepository;

	/**
	 * Save / Update Order
	 */
	@Override
	public BaseDTO saveAndUpdate(OrderDTO orderDTO) {

		log.info("Inside saveAndUpdate() - START");

		BaseDTO baseDTO = null;
		String errorMessage = null;

		try {

			baseDTO = validateSaveAndUpdate(orderDTO);

		} catch (MarketManagementException ex) {

			errorMessage = ex.getMessage();
			log.error("MarketManagementException in saveAndUpdate : {}", errorMessage);

		} catch (Exception ex) {

			errorMessage = messageService.getMessage("error.something.went.wrong");
			log.error("Exception in saveAndUpdate()", ex);

		}

		if (StringUtils.isBlank(errorMessage) && baseDTO == null) {
			errorMessage = messageService.getMessage("error.something.went.wrong");
		}

		if (StringUtils.isNotBlank(errorMessage)) {
			baseDTO = ResponseBuilder.error(errorMessage);
		}

		log.info("Inside saveAndUpdate() - END");

		return baseDTO;
	}

	/**
	 * Validation + Save / Update
	 */
	private BaseDTO validateSaveAndUpdate(OrderDTO orderDTO) throws Exception {

		log.info("Inside validateSaveAndUpdate() - START");

		if (orderDTO == null) {
			throw new MarketManagementException(messageService.getMessage("error.invalid.request"));
		}

		if (StringUtils.isBlank(orderDTO.getUserCode())) {
			throw new MarketManagementException(messageService.getMessage("error.user.required"));
		}

		if (orderDTO.getOrderItems() == null || orderDTO.getOrderItems().isEmpty()) {
			throw new MarketManagementException(messageService.getMessage("error.order.items.required"));
		}

		User user = userRepository.findByUserCode(orderDTO.getUserCode())
				.orElseThrow(() -> new MarketManagementException(messageService.getMessage("error.user.not.found")));

		Order order;

		if (orderDTO.getId() != null) {

			order = orderRepository.findById(orderDTO.getId()).orElseThrow(
					() -> new MarketManagementException(messageService.getMessage("error.order.not.found")));

			order.setModifiedBy(user.getId());
			order.setModifiedDate(LocalDateTime.now());
			order.setVersion(order.getVersion() + 1);

		} else {

			order = new Order();
			order.setCreatedBy(user.getId());
			order.setCreatedDate(LocalDateTime.now());
			order.setOrderNo(generateOrderNo());
			order.setVersion(1L);
		}

		order.setUser(user);
		order.setOrderDate(LocalDateTime.now());
		order.setStatus(StringUtils.isBlank(orderDTO.getStatus()) ? "PENDING" : orderDTO.getStatus());

		BigDecimal grandTotal = BigDecimal.ZERO;

		order = orderRepository.save(order);

		if (orderDTO.getId() != null) {
			orderItemRepository.deleteByOrder(order);
		}

		for (OrderItemDTO itemDTO : orderDTO.getOrderItems()) {

			if (StringUtils.isBlank(itemDTO.getProductCode())) {
				throw new MarketManagementException(messageService.getMessage("error.product.required"));
			}

			if (StringUtils.isBlank(itemDTO.getUnitCode())) {
				throw new MarketManagementException(messageService.getMessage("error.unit.required"));
			}

			if (itemDTO.getQuantity() == null || itemDTO.getQuantity().compareTo(BigDecimal.ZERO) <= 0) {
				throw new MarketManagementException(messageService.getMessage("error.quantity.required"));
			}

			Product product = productRepository.findByProductCode(itemDTO.getProductCode()).orElseThrow(
					() -> new MarketManagementException(messageService.getMessage("error.product.not.found")));

			Unit unit = unitRepository.findByUnitCode(itemDTO.getUnitCode()).orElseThrow(
					() -> new MarketManagementException(messageService.getMessage("error.unit.not.found")));

			boolean exists = productUnitRepository.existsByProductIdAndUnitId(product.getId(), unit.getId());

			if (!exists) {
				throw new MarketManagementException(messageService.getMessage("error.product.unit.not.mapped"));
			}

			OrderItem orderItem;

			// UPDATE
			if (itemDTO.getId() != null) {

				orderItem = orderItemRepository.findById(itemDTO.getId()).orElseThrow(
						() -> new MarketManagementException(messageService.getMessage("error.order.item.not.found")));

			}
			// INSERT
			else {

				orderItem = new OrderItem();
			}

			orderItem.setOrder(order);
			orderItem.setProduct(product);
			orderItem.setUnit(unit);
			orderItem.setQuantity(itemDTO.getQuantity());

			// Later price calculation
			orderItem.setUnitPrice(BigDecimal.ZERO);
			orderItem.setTotalPrice(BigDecimal.ZERO);

			orderItemRepository.save(orderItem);
		}

		order.setTotalPrice(grandTotal);
		orderRepository.save(order);

		log.info("Inside validateSaveAndUpdate() - END");

		return ResponseBuilder.success(orderDTO.getId() == null ? messageService.getMessage("success.order.saved")
				: messageService.getMessage("success.order.updated"));
	}

	/**
	 * Generate Order Number
	 */
	private String generateOrderNo() {

		Order lastOrder = orderRepository.findTopByOrderByIdDesc();

		if (lastOrder == null || StringUtils.isBlank(lastOrder.getOrderNo())) {
			return "ORD001";
		}

		String lastCode = lastOrder.getOrderNo();

		int number = Integer.parseInt(lastCode.replace("ORD", ""));

		return String.format("ORD%03d", number + 1);
	}

	@Override
	public BaseDTO deleteOrder(OrderDeleteDTO orderDeleteDTO) {

		log.info("Inside deleteOrder() - START");

		BaseDTO baseDTO = null;
		String errorMessage = null;

		try {

			baseDTO = validateDeleteOrder(orderDeleteDTO);

		} catch (MarketManagementException ex) {

			errorMessage = ex.getMessage();
			log.error("MarketManagementException : {}", errorMessage);

		} catch (Exception ex) {

			errorMessage = messageService.getMessage("error.something.went.wrong");
			log.error("Exception : ", ex);

		}

		if (StringUtils.isBlank(errorMessage) && baseDTO == null) {
			errorMessage = messageService.getMessage("error.something.went.wrong");
		}

		if (StringUtils.isNotBlank(errorMessage)) {
			baseDTO = ResponseBuilder.error(errorMessage);
		}

		log.info("Inside deleteOrder() - END");

		return baseDTO;
	}

	/**
	 * @param orderDeleteDTO
	 * @return
	 * @throws Exception
	 */
	private BaseDTO validateDeleteOrder(OrderDeleteDTO orderDeleteDTO) throws Exception {

		log.info("Inside validateDeleteOrder() - START");

		if (orderDeleteDTO == null || orderDeleteDTO.getOrderId() == null) {
			throw new MarketManagementException(messageService.getMessage("error.order.required"));
		}

		Order order = orderRepository.findById(orderDeleteDTO.getOrderId())
				.orElseThrow(() -> new MarketManagementException(messageService.getMessage("error.order.not.found")));

		// Delete selected items
		for (Long orderItemId : orderDeleteDTO.getOrderItemIds()) {

			OrderItem orderItem = orderItemRepository.findById(orderItemId).orElseThrow(
					() -> new MarketManagementException(messageService.getMessage("error.order.item.not.found")));

			orderItemRepository.delete(orderItem);
		}

		// Check remaining items
		long count = orderItemRepository.countByOrderId(order.getId());

		// Delete order if no items
		if (count == 0) {
			orderRepository.delete(order);
		}

		log.info("Inside validateDeleteOrder() - END");

		return ResponseBuilder.success(messageService.getMessage("success.order.deleted"));
	}
	
	
	/**
	 *
	 */
	@Override
	public BaseDTO getOrderList(OrderListDTO orderListDTO) {

		log.info("Inside getOrderList() - START");

		BaseDTO baseDTO = null;
		String errorMessage = null;

		try {

			baseDTO = validateAndGetOrderList(orderListDTO);

		} catch (MarketManagementException ex) {

			errorMessage = ex.getMessage();

			log.error("MarketManagementException in getOrderList : {}", errorMessage);

		} catch (Exception ex) {

			errorMessage = messageService.getMessage("error.something.went.wrong");

			log.error("Exception in getOrderList()", ex);
		}

		if (StringUtils.isBlank(errorMessage) && baseDTO == null) {

			errorMessage = messageService.getMessage("error.something.went.wrong");
		}

		if (StringUtils.isNotBlank(errorMessage)) {

			baseDTO = ResponseBuilder.error(errorMessage);
		}

		log.info("Inside getOrderList() - END");

		return baseDTO;
	}
	
	/**
	 * @param orderListDTO
	 * @return
	 * @throws Exception
	 */
	private BaseDTO validateAndGetOrderList(OrderListDTO orderListDTO) throws Exception {

		log.info("Inside validateAndGetOrderList() - START");

		/*
		 * REQUEST VALIDATION
		 */

		if (orderListDTO == null) {

			throw new MarketManagementException(messageService.getMessage("error.invalid.request"));
		}

		if (StringUtils.isBlank(orderListDTO.getUserCode())) {

			throw new MarketManagementException(messageService.getMessage("error.user.required"));
		}

		/*
		 * FIND USER
		 */

		User user = userRepository.findByUserCode(orderListDTO.getUserCode())
				.orElseThrow(() -> new MarketManagementException(messageService.getMessage("error.user.not.found")));

		/*
		 * GET USER ORDERS
		 */

		List<Order> orders = orderRepository.findByUser_IdOrderByIdDesc(user.getId());

		List<OrderDTO> orderDTOList = new ArrayList<>();

		/*
		 * CONVERT ENTITY -> DTO
		 */

		for (Order order : orders) {

			OrderDTO orderDTO = new OrderDTO();

			orderDTO.setId(order.getId());

			orderDTO.setOrderNo(order.getOrderNo());

			orderDTO.setUserCode(user.getUserCode());

			orderDTO.setOrderDate(order.getOrderDate());

			orderDTO.setStatus(order.getStatus());

			orderDTO.setTotalPrice(order.getTotalPrice());

			/*
			 * GET ORDER ITEMS
			 */

			List<OrderItem> orderItems = orderItemRepository.findByOrder_Id(order.getId());

			List<OrderItemDTO> itemDTOList = new ArrayList<>();

			for (OrderItem orderItem : orderItems) {

				OrderItemDTO itemDTO = new OrderItemDTO();

				/*
				 * IMPORTANT FOR UPDATE / DELETE
				 */

				itemDTO.setId(orderItem.getId());

				itemDTO.setProductCode(orderItem.getProduct().getProductCode());

				itemDTO.setProductName(orderItem.getProduct().getProductName());

				itemDTO.setUnitCode(orderItem.getUnit().getUnitCode());

				itemDTO.setUnitName(orderItem.getUnit().getUnitName());

				itemDTO.setQuantity(orderItem.getQuantity());

				itemDTOList.add(itemDTO);
			}

			orderDTO.setOrderItems(itemDTOList);

			orderDTOList.add(orderDTO);
		}

		log.info("Total Orders Found : {}", orderDTOList.size());

		log.info("Inside validateAndGetOrderList() - END");

		return ResponseBuilder.success(orderDTOList);
	}

	
	@Override
	public BaseDTO getWarehouseOrderList() {

		log.info("Inside getWarehouseOrderList() - START");

		BaseDTO baseDTO = null;
		String errorMessage = null;

		try {

			baseDTO = validateAndGetWarehouseOrderList();

		} catch (MarketManagementException ex) {

			errorMessage = ex.getMessage();

			log.error("MarketManagementException in getWarehouseOrderList : {}", errorMessage);

		} catch (Exception ex) {

			errorMessage = messageService.getMessage("error.something.went.wrong");

			log.error("Exception in getWarehouseOrderList()", ex);
		}

		if (StringUtils.isBlank(errorMessage) && baseDTO == null) {

			errorMessage = messageService.getMessage("error.something.went.wrong");
		}

		if (StringUtils.isNotBlank(errorMessage)) {

			baseDTO = ResponseBuilder.error(errorMessage);
		}

		log.info("Inside getWarehouseOrderList() - END");

		return baseDTO;
	}

	/**
	 * Get all pending orders for warehouse
	 *
	 * @return
	 * @throws Exception
	 */
	private BaseDTO validateAndGetWarehouseOrderList() throws Exception {

		log.info("Inside validateAndGetWarehouseOrderList() - START");

		/*
		 * GET ALL PENDING ORDERS
		 */

		List<Order> orders = orderRepository.findByStatusInOrderByIdDesc(List.of("PENDING", "CONFIRMED"));
		
		List<OrderDTO> orderDTOList = new ArrayList<>();

		/*
		 * CONVERT ORDER ENTITY -> DTO
		 */

		for (Order order : orders) {

			OrderDTO orderDTO = new OrderDTO();

			orderDTO.setId(order.getId());

			orderDTO.setOrderNo(order.getOrderNo());

			orderDTO.setUserCode(order.getUser().getUserCode());
			
			orderDTO.setBusinessName(order.getUser().getBusinessName());

			orderDTO.setOrderDate(order.getOrderDate());

			orderDTO.setStatus(order.getStatus());

			orderDTO.setTotalPrice(order.getTotalPrice());

			/*
			 * GET ORDER ITEMS
			 */

			List<OrderItem> orderItems = orderItemRepository.findByOrder_Id(order.getId());

			List<OrderItemDTO> itemDTOList = new ArrayList<>();

			/*
			 * CONVERT ORDER ITEM ENTITY -> DTO
			 */

			for (OrderItem orderItem : orderItems) {

				OrderItemDTO itemDTO = new OrderItemDTO();

				itemDTO.setId(orderItem.getId());

				itemDTO.setProductCode(orderItem.getProduct().getProductCode());

				itemDTO.setProductName(orderItem.getProduct().getProductName());

				itemDTO.setUnitCode(orderItem.getUnit().getUnitCode());

				itemDTO.setUnitName(orderItem.getUnit().getUnitName());

				itemDTO.setQuantity(orderItem.getQuantity());

				itemDTO.setUnitPrice(orderItem.getUnitPrice());

				itemDTO.setTotalPrice(orderItem.getTotalPrice());

				itemDTOList.add(itemDTO);
			}

			orderDTO.setOrderItems(itemDTOList);

			orderDTOList.add(orderDTO);
		}

		log.info("Total Pending Orders Found : {}", orderDTOList.size());

		log.info("Inside validateAndGetWarehouseOrderList() - END");

		return ResponseBuilder.success(orderDTOList);
	}
	
	
	
	/**
	 *
	 */
	@Override
	public BaseDTO confirmOrder(OrderDTO orderDTO) {

		log.info("Inside confirmOrder() - START");

		BaseDTO baseDTO = null;
		String errorMessage = null;

		try {

			baseDTO = validateAndConfirmOrder(orderDTO);

		} catch (MarketManagementException ex) {

			errorMessage = ex.getMessage();

			log.error("MarketManagementException in confirmOrder : {}", errorMessage);

		} catch (Exception ex) {

			errorMessage = messageService.getMessage("error.something.went.wrong");

			log.error("Exception in confirmOrder()", ex);
		}

		if (StringUtils.isBlank(errorMessage) && baseDTO == null) {

			errorMessage = messageService.getMessage("error.something.went.wrong");
		}

		if (StringUtils.isNotBlank(errorMessage)) {

			baseDTO = ResponseBuilder.error(errorMessage);
		}

		log.info("Inside confirmOrder() - END");

		return baseDTO;
	}


	/**
	 * Validate and Confirm Order
	 *
	 * @param orderDTO
	 * @return
	 * @throws Exception
	 */
	private BaseDTO validateAndConfirmOrder(
			OrderDTO orderDTO) throws Exception {

		log.info("Inside validateAndConfirmOrder() - START");

		/*
		 * REQUEST VALIDATION
		 */

		if (orderDTO == null || orderDTO.getId() == null) {

			throw new MarketManagementException("Order is required");
		}

		if (orderDTO.getOrderItems() == null || orderDTO.getOrderItems().isEmpty()) {

			throw new MarketManagementException("Order items are required");
		}

		/*
		 * FIND ORDER
		 */

		Order order = orderRepository.findById(orderDTO.getId())
				.orElseThrow(() -> new MarketManagementException(messageService.getMessage("error.order.not.found")));

		/*
		 * STATUS VALIDATION
		 */

		if (!"PENDING".equalsIgnoreCase(order.getStatus())) {

			throw new MarketManagementException("Only pending order can be confirmed");
		}

		BigDecimal grandTotal = BigDecimal.ZERO;

		/*
		 * UPDATE EACH ORDER ITEM PRICE
		 */

		for (OrderItemDTO itemDTO : orderDTO.getOrderItems()) {

			if (itemDTO.getId() == null) {

				throw new MarketManagementException("Order item is required");
			}

			if (itemDTO.getUnitPrice() == null || itemDTO.getUnitPrice().compareTo(BigDecimal.ZERO) <= 0) {

				throw new MarketManagementException("Unit price is required");
			}

			OrderItem orderItem = orderItemRepository.findById(itemDTO.getId()).orElseThrow(
					() -> new MarketManagementException(messageService.getMessage("error.order.item.not.found")));

			/*
			 * CHECK ITEM BELONGS TO ORDER
			 */

			if (!orderItem.getOrder().getId().equals(order.getId())) {

				throw new MarketManagementException("Invalid order item");
			}

			/*
			 * CALCULATE ITEM TOTAL
			 */

			BigDecimal itemTotal = orderItem.getQuantity().multiply(itemDTO.getUnitPrice());

			orderItem.setUnitPrice(itemDTO.getUnitPrice());

			orderItem.setTotalPrice(itemTotal);

			orderItemRepository.save(orderItem);

			grandTotal = grandTotal.add(itemTotal);
		}

		/*
		 * UPDATE ORDER TOTAL AND STATUS
		 */

		order.setTotalPrice(grandTotal);

		order.setStatus("CONFIRMED");

		order.setModifiedDate(LocalDateTime.now());

		order.setVersion(order.getVersion() + 1);

		orderRepository.save(order);

		log.info("Order Confirmed Successfully : {}", order.getOrderNo());

		log.info("Inside validateAndConfirmOrder() - END");

		return ResponseBuilder.success("Order confirmed successfully");
	}
	
	
	/**
	 *
	 */
	@Override
	public BaseDTO deliverOrder(OrderDTO orderDTO) {

		log.info("Inside deliverOrder() - START");

		BaseDTO baseDTO = null;
		String errorMessage = null;

		try {

			baseDTO = validateAndDeliverOrder(orderDTO);

		} catch (MarketManagementException ex) {

			errorMessage = ex.getMessage();

			log.error("MarketManagementException in deliverOrder : {}", errorMessage);

		} catch (Exception ex) {

			errorMessage = messageService.getMessage("error.something.went.wrong");

			log.error("Exception in deliverOrder()", ex);
		}

		if (StringUtils.isBlank(errorMessage) && baseDTO == null) {

			errorMessage = messageService.getMessage("error.something.went.wrong");
		}

		if (StringUtils.isNotBlank(errorMessage)) {

			baseDTO = ResponseBuilder.error(errorMessage);
		}

		log.info("Inside deliverOrder() - END");

		return baseDTO;
	}


	/**
	 * Validate and Deliver Order
	 *
	 * @param orderDTO
	 * @return
	 * @throws Exception
	 */
	private BaseDTO validateAndDeliverOrder(
			OrderDTO orderDTO) throws Exception {

		log.info("Inside validateAndDeliverOrder() - START");

		/*
		 * REQUEST VALIDATION
		 */

		if (orderDTO == null || orderDTO.getId() == null) {

			throw new MarketManagementException("Order is required");
		}

		/*
		 * FIND ORDER
		 */

		Order order = orderRepository.findById(orderDTO.getId())
				.orElseThrow(() -> new MarketManagementException(messageService.getMessage("error.order.not.found")));

		/*
		 * STATUS VALIDATION
		 */

		if (!"CONFIRMED".equalsIgnoreCase(order.getStatus())) {

			throw new MarketManagementException("Only confirmed order can be delivered");
		}

		/*
		 * UPDATE STATUS
		 */

		order.setStatus("DELIVERED");

		order.setModifiedDate(LocalDateTime.now());

		order.setVersion(order.getVersion() + 1);

		orderRepository.save(order);

		log.info("Order Delivered Successfully : {}", order.getOrderNo());

		log.info("Inside validateAndDeliverOrder() - END");

		return ResponseBuilder.success("Order delivered successfully");
	}
	
	
	/**
	 *
	 */
	@Override
	public BaseDTO getWarehouseDeliveredOrders() {

		log.info("getWarehouseDeliveredOrders() - START");

		BaseDTO baseDTO = new BaseDTO();

		try {

			baseDTO = getWarehouseDeliveredOrdersLogic();

		} catch (Exception e) {

			log.error("getWarehouseDeliveredOrders() - ERROR", e);

			baseDTO.setStatusCode(1);

			baseDTO.setErrorDescription("Unable to fetch warehouse delivered orders");
		}

		log.info("getWarehouseDeliveredOrders() - END");

		return baseDTO;
	}

	/**
	 * @return
	 */
	private BaseDTO getWarehouseDeliveredOrdersLogic() {

		BaseDTO response = new BaseDTO();

		List<Order> orders = orderRepository.findByStatusOrderByIdDesc("DELIVERED");

		List<OrderDTO> orderDTOList = new ArrayList<>();

		for (Order order : orders) {

			OrderDTO orderDTO = mapOrderToDTO(order);

			orderDTOList.add(orderDTO);
		}

		response.setStatusCode(0);

		response.setResponseContent(orderDTOList);

		return response;
	}
	
	
	@Override
	public BaseDTO getShopDeliveredOrders(OrderListDTO orderListDTO) {

		log.info("getShopDeliveredOrders() - START");

		BaseDTO baseDTO = new BaseDTO();

		try {

			baseDTO = getShopDeliveredOrdersLogic(orderListDTO);

		} catch (Exception e) {

			log.error("getShopDeliveredOrders() - ERROR", e);

			baseDTO.setStatusCode(1);

			baseDTO.setErrorDescription("Unable to fetch shop delivered orders");
		}

		log.info("getShopDeliveredOrders() - END");

		return baseDTO;
	}


	private BaseDTO getShopDeliveredOrdersLogic(
	        OrderListDTO orderListDTO
	) {

		BaseDTO response = new BaseDTO();

		Optional<User> userOptional = userRepository.findByUserCode(orderListDTO.getUserCode());

		if (userOptional.isEmpty()) {

			response.setStatusCode(1);

			response.setErrorDescription("User not found");

			return response;
		}

		User user = userOptional.get();

		List<Order> orders = orderRepository.findByUser_IdAndStatusOrderByIdDesc(user.getId(), "DELIVERED");

		List<OrderDTO> orderDTOList = new ArrayList<>();

		for (Order order : orders) {

			OrderDTO orderDTO = mapOrderToDTO(order);

			orderDTOList.add(orderDTO);
		}

		response.setStatusCode(0);

		response.setResponseContent(orderDTOList);

		return response;
	}

	/**
	 * @param order
	 * @return
	 */
	private OrderDTO mapOrderToDTO(Order order) {

		OrderDTO orderDTO = new OrderDTO();

		orderDTO.setId(order.getId());
		orderDTO.setOrderNo(order.getOrderNo());

		if (order.getUser() != null) {

			orderDTO.setUserCode(order.getUser().getUserCode());

			orderDTO.setBusinessName(order.getUser().getBusinessName());
		}

		orderDTO.setOrderDate(order.getOrderDate());

		orderDTO.setStatus(order.getStatus());

		orderDTO.setTotalPrice(order.getTotalPrice());

		orderDTO.setVersion(order.getVersion());

		List<OrderItemDTO> orderItemDTOList = new ArrayList<>();

		List<OrderItem> orderItems = orderItemRepository.findByOrder_Id(order.getId());

		for (OrderItem item : orderItems) {

			OrderItemDTO itemDTO = new OrderItemDTO();

			itemDTO.setId(item.getId());

			itemDTO.setOrderId(order.getId());

			if (item.getProduct() != null) {

				itemDTO.setProductId(item.getProduct().getId());

				itemDTO.setProductCode(item.getProduct().getProductCode());

				itemDTO.setProductName(item.getProduct().getProductName());
			}

			if (item.getUnit() != null) {

				itemDTO.setUnitId(item.getUnit().getId());

				itemDTO.setUnitCode(item.getUnit().getUnitCode());

				itemDTO.setUnitName(item.getUnit().getUnitName());
			}

			itemDTO.setQuantity(item.getQuantity());

			itemDTO.setUnitPrice(item.getUnitPrice());

			itemDTO.setTotalPrice(item.getTotalPrice());

			orderItemDTOList.add(itemDTO);
		}

		orderDTO.setOrderItems(orderItemDTOList);

		return orderDTO;
	}
	
}