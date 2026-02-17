package com.example.ecom.service;

import com.example.ecom.model.Cart;
import com.example.ecom.model.Order;
import com.example.ecom.model.Product;
import com.example.ecom.repository.CartRepository;
import com.example.ecom.repository.OrderRepository;
import com.example.ecom.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepo;
    private final CartRepository cartRepo;
    private final ProductRepository productRepo;

    public OrderService(OrderRepository orderRepo, CartRepository cartRepo, ProductRepository productRepo) {
        this.orderRepo = orderRepo;
        this.cartRepo = cartRepo;
        this.productRepo = productRepo;
    }

    // updated: accept useWallet and walletAmount, reduce stock for ordered items
    public Order placeOrder(String userId, boolean useWallet, double walletAmount) {
        Cart cart = cartRepo.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Cart empty"));

        if (cart.getItems().isEmpty()) {
            throw new RuntimeException("Cart is empty. Cannot place order.");
        }

        Order order = new Order();
        order.setUserId(userId);
        order.setItems(cart.getItems());
        order.setStatus("PLACED");

        double totalPrice = cart.getItems().stream()
                .mapToDouble(item -> {
                    Product product = productRepo.findById(item.getProductId())
                            .orElseThrow(() -> new RuntimeException("Product not found: " + item.getProductId()));
                    return item.getQuantity() * product.getPrice();
                })
                .sum();

        order.setTotalPrice(totalPrice);

        // record wallet usage on order (backend record)
        if (useWallet) {
            order.setWalletUsed(walletAmount);
        }

        // reduce stock for each product and save
        cart.getItems().forEach(item -> {
            Product product = productRepo.findById(item.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found: " + item.getProductId()));
            int remaining = Math.max(0, product.getStock() - item.getQuantity());
            product.setStock(remaining);
            productRepo.save(product);
        });

        Order savedOrder = orderRepo.save(order);
        cartRepo.delete(cart);
        return savedOrder;
    }

    public List<Order> getUserOrders(String userId) {
        return orderRepo.findByUserId(userId);
    }
}
