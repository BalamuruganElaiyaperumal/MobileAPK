package com.market.management.service.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.market.management.dto.OrderItemDTO;
import com.market.management.model.Order;
import com.market.management.model.OrderItem;
import com.market.management.model.Product;
import com.market.management.model.Unit;
import com.market.management.repository.OrderItemRepository;
import com.market.management.repository.OrderRepository;
import com.market.management.repository.ProductRepository;
import com.market.management.repository.UnitRepository;
import com.market.management.service.OrderItemService;

@Service
public class OrderItemServiceImpl implements OrderItemService {

	@Autowired
	private OrderRepository orderRepository;

	@Autowired
	private OrderItemRepository orderItemRepository;

	@Autowired
	private ProductRepository productRepository;

	@Autowired
	private UnitRepository unitRepository;

	@Override
	public void saveOrderItems(Long orderId, List<OrderItemDTO> orderItems) {

		Order order = orderRepository.findById(orderId).orElseThrow();

		for (OrderItemDTO dto : orderItems) {

			OrderItem item = new OrderItem();

			Product product = productRepository.findById(dto.getProductId()).orElseThrow();

			Unit unit = unitRepository.findById(dto.getUnitId()).orElseThrow();

			item.setOrder(order);
			item.setProduct(product);
			item.setUnit(unit);
			item.setQuantity(dto.getQuantity());
			item.setUnitPrice(dto.getUnitPrice());
			item.setTotalPrice(dto.getTotalPrice());

			orderItemRepository.save(item);
		}
	}
}