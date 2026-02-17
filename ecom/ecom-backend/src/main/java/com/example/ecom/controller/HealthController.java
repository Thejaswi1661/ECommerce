package com.example.ecom.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.HashMap;
import java.util.Map;

@RestController
public class HealthController {

    @GetMapping("/api/health")
    public Map<String, Object> health() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "UP");
        response.put("message", " BeautyHub Backend is Running!");
        response.put("timestamp", System.currentTimeMillis());
        response.put("api", "http://localhost:8080/api");
        return response;
    }
}
