package com.example.ecom.service;

import com.example.ecom.model.User;
import com.example.ecom.model.Wallet;
import com.example.ecom.repository.UserRepository;
import com.example.ecom.repository.WalletRepository;
import org.springframework.stereotype.Service;

@Service
public class WalletService {

    private final WalletRepository walletRepository;
    private final UserRepository userRepository;

    public WalletService(WalletRepository walletRepository,
                         UserRepository userRepository) {
        this.walletRepository = walletRepository;
        this.userRepository = userRepository;
    }

    // Add money to wallet
    public Wallet addMoney(String email, double amount) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Wallet wallet = walletRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    Wallet w = new Wallet();
                    w.setUserId(user.getId());
                    w.setBalance(0);
                    return w;
                });

        wallet.setBalance(wallet.getBalance() + amount);
        return walletRepository.save(wallet);
    }

    // Get wallet
    public Wallet getWallet(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return walletRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    Wallet w = new Wallet();
                    w.setUserId(user.getId());
                    w.setBalance(0);
                    return walletRepository.save(w);
                });
    }

    // Pay from wallet
    public Wallet pay(String email, double amount) {
        Wallet wallet = getWallet(email);
        if (wallet.getBalance() < amount) {
            throw new RuntimeException("Insufficient balance");
        }
        wallet.setBalance(wallet.getBalance() - amount);
        return walletRepository.save(wallet);
    }
}
