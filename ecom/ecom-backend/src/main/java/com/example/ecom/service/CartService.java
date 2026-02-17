package com.example.ecom.service;

import com.example.ecom.model.Cart;
import com.example.ecom.model.CartItem;
import com.example.ecom.model.Product;
import com.example.ecom.repository.CartRepository;
import com.example.ecom.repository.ProductRepository;
import org.springframework.stereotype.Service;

@Service
public class CartService {

    private final CartRepository cartRepo;
    private final ProductRepository productRepo;

    public CartService(CartRepository cartRepo, ProductRepository productRepo) {
        this.cartRepo = cartRepo;
        this.productRepo = productRepo;
    }

    public Cart getCart(String userId) {
        return cartRepo.findByUserId(userId)
                .orElseGet(() -> cartRepo.save(new Cart(userId)));
    }

    public Cart addToCart(String userId, String productId, int quantity) {
        Cart cart = getCart(userId);

        Product product = productRepo.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        boolean found = false;

        for (CartItem item : cart.getItems()) {
            if (item.getProductId().equals(productId)) {
                item.setQuantity(item.getQuantity() + quantity);
                found = true;
                break;
            }
        }

        if (!found) {
            cart.getItems().add(
                    new CartItem(
                            productId,          // String
                            quantity,           // int
                            product.getPrice()  // double
                    )
            );
        }

        recalculateTotal(cart);
        return cartRepo.save(cart);
    }

    public Cart updateQuantity(String userId, String productId, int quantity) {
        Cart cart = getCart(userId);

        cart.getItems().removeIf(item -> {
            if (item.getProductId().equals(productId)) {
                if (quantity <= 0) return true;
                item.setQuantity(quantity);
            }
            return false;
        });

        recalculateTotal(cart);
        return cartRepo.save(cart);
    }

    public Cart removeFromCart(String userId, String productId) {
        Cart cart = getCart(userId);
        cart.getItems().removeIf(item -> item.getProductId().equals(productId));
        recalculateTotal(cart);
        return cartRepo.save(cart);
    }

    public void clearCart(String userId) {
        Cart cart = getCart(userId);
        cart.getItems().clear();
        cart.setTotalAmount(0);
        cartRepo.save(cart);
    }

    private void recalculateTotal(Cart cart) {
        double total = 0;
        for (CartItem item : cart.getItems()) {
            total += item.getPrice() * item.getQuantity();
        }
        cart.setTotalAmount(total);
    }
}
