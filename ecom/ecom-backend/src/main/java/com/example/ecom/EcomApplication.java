package com.example.ecom;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@SpringBootApplication
public class EcomApplication {

	private static final Logger logger = LoggerFactory.getLogger(EcomApplication.class);

	public static void main(String[] args) {
		SpringApplication.run(EcomApplication.class, args);
		
		logger.info("\n========================================");
		logger.info("✅ BeautyHub Backend is Running!");
		logger.info("📍 Server: http://localhost:8080");
		logger.info("📍 API: http://localhost:8080/api/products");
		logger.info("📍 Health: http://localhost:8080/api/health");
		logger.info("========================================\n");
	}

	@Bean
	public WebMvcConfigurer corsConfigurer() {
		return new WebMvcConfigurer() {
			@Override
			public void addCorsMappings(CorsRegistry registry) {
				registry.addMapping("/api/**")
						.allowedOrigins("*")
						.allowedMethods("*")
						.allowedHeaders("*")
						.maxAge(3600);
			}
		};
	}
}
