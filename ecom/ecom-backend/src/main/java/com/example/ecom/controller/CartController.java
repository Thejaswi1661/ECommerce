package com.example.ecom.controller;

import com.example.ecom.model.Cart;
import com.example.ecom.service.CartService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "http://localhost:3000")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    // GET CART
    @GetMapping("/get/{userId}")
    public ResponseEntity<Cart> getCart(@PathVariable("userId") String userId) {
        try {
            return ResponseEntity.ok(cartService.getCart(userId));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(null);
        }
    }


    @PostMapping("/add/{productId}")
    public Cart addToCart(
            @PathVariable("productId") String productId,
            @RequestParam("userId") String userId) {
        int quantity = 1;
        return cartService.addToCart(userId, productId, quantity);
    }

    // UPDATE QUANTITY - PUT /api/cart/{userId}/{productId}
    @PutMapping("/update/{userId}/{productId}")
    public ResponseEntity<?> updateQuantity(
            @PathVariable("userId") String userId,
            @PathVariable("productId") String productId,
            @RequestBody Map<String, Object> body) {
        try {
            int quantity = Integer.parseInt(body.get("quantity").toString());
            Cart cart = cartService.updateQuantity(userId, productId, quantity);
            return ResponseEntity.ok(cart);
        } catch (Exception e) {
            return ResponseEntity.status(400).body(Map.of("error", e.getMessage()));
        }
    }

    // NEW: legacy-compatible PUT endpoint for updating quantity via query param
    @PutMapping("/{userId}/{productId}")
    public ResponseEntity<?> updateQuantityLegacy(
            @PathVariable("userId") String userId,
            @PathVariable("productId") String productId,
            @RequestParam("quantity") int quantity) {
        try {
            Cart cart = cartService.updateQuantity(userId, productId, quantity);
            return ResponseEntity.ok(cart);
        } catch (Exception e) {
            return ResponseEntity.status(400).body(Map.of("error", e.getMessage()));
        }
    }

    // REMOVE ITEM - DELETE /api/cart/{userId}/{productId}
    @DeleteMapping("/{userId}/{productId}")
    public ResponseEntity<?> removeItem(
            @PathVariable("userId") String userId,
            @PathVariable("productId") String productId) {
        try {
            Cart cart = cartService.removeFromCart(userId, productId);
            return ResponseEntity.ok(cart);
        } catch (Exception e) {
            return ResponseEntity.status(400)
                .body(Map.of("error", e.getMessage()));
        }
    }

    // CLEAR CART - DELETE /api/cart/{userId}
    @DeleteMapping("/{userId}")
    public ResponseEntity<?> clearCart(@PathVariable("userId") String userId) {
        try {
            cartService.clearCart(userId);
            return ResponseEntity.ok(Map.of("message", "Cart cleared"));
        } catch (Exception e) {
            return ResponseEntity.status(400)
                .body(Map.of("error", e.getMessage()));
        }
    }
}
