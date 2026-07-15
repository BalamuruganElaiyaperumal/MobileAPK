package com.market.management.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.market.management.model.Order;
import com.market.management.model.OrderItem;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {


    /**
     * Delete Order Items by Order
     */
    void deleteByOrder(Order order);

	

	/**
	 * @param id
	 * @return
	 */
	long countByOrderId(Long id);
	
    /**
     * @param orderId
     * @return
     */
    List<OrderItem> findByOrder_Id(Long orderId);


}