package com.example.ecom.controller;

import com.example.ecom.model.Wallet;
import com.example.ecom.service.WalletService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/wallet")
@CrossOrigin(origins = "http://localhost:3000")
public class WalletController {

    private final WalletService walletService;


    public WalletController(WalletService walletService) {
        this.walletService = walletService;
    }


    @GetMapping
    public ResponseEntity<Wallet> getWallet(Authentication authentication) {
        String email = authentication.getName();
        Wallet wallet = walletService.getWallet(email);
        return ResponseEntity.ok(wallet);
    }


    @PostMapping("/add")
    public ResponseEntity<Wallet> addMoney(
            @RequestBody Map<String, Object> payload,
            Authentication authentication) {

        String email = authentication.getName();
        double amount = Double.parseDouble(payload.get("amount").toString());

        Wallet wallet = walletService.addMoney(email, amount);
        return ResponseEntity.ok(wallet);
    }


    @PostMapping("/pay")
    public ResponseEntity<Wallet> pay(
            @RequestBody Map<String, Object> body,
            Authentication authentication) {

        String email = authentication.getName();
        double amount = Double.parseDouble(body.get("amount").toString());

        Wallet wallet = walletService.pay(email, amount);
        return ResponseEntity.ok(wallet);
    }
}
