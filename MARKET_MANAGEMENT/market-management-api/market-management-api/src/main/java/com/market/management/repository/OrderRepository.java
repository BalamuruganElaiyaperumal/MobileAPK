package com.market.management.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.market.management.model.Order;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    /**
     * Generate Next Order Number
     */
    Order findTopByOrderByIdDesc();
    
    /**
     * @param userId
     * @return
     */
    List<Order> findByUser_IdOrderByIdDesc(Long userId);
    
    /**
     * @param status
     * @return
     */
    List<Order> findByStatusInOrderByIdDesc(List<String> statuses);
    
    
    
    
    /**
     * Warehouse - All Delivered Orders
     *
     * @param status
     * @return
     */
    List<Order> findByStatusOrderByIdDesc(String status);


    /**
	 * Shop - Delivered Orders by User
	 *
	 * @param userId
	 * @param status
	 * @return
	 */
	List<Order> findByUser_IdAndStatusOrderByIdDesc(Long userId, String status);

}