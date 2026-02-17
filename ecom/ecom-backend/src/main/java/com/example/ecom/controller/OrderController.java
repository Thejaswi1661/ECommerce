package com.example.ecom.controller;

import com.example.ecom.model.Order;
import com.example.ecom.repository.OrderRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    private final OrderRepository orderRepository;

    public OrderController(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @PostMapping("/{userId}")
    public ResponseEntity<Order> placeOrder(
            @PathVariable("userId") String userId,
            @RequestBody Order order
    ) {
        order.setUserId(userId);
        order.setStatus("PLACED");

        System.out.println("ORDER RECEIVED: " + order);

        Order savedOrder = orderRepository.save(order);
        return ResponseEntity.ok(savedOrder);
    }
    @GetMapping
    public ResponseEntity<?> getAllOrders() {
        return ResponseEntity.ok(orderRepository.findAll());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserOrders(
            @PathVariable String userId
    ) {
        return ResponseEntity.ok(orderRepository.findByUserId(userId));
    }


}
