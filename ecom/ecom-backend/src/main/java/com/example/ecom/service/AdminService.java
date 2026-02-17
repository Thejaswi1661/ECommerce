package com.example.ecom.service;

import com.example.ecom.model.Category;
import com.example.ecom.model.Product;
import com.example.ecom.repository.CategoryRepository;
import com.example.ecom.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminService {

    private final CategoryRepository categoryRepo;
    private final ProductRepository productRepo;

    public AdminService(CategoryRepository categoryRepo, ProductRepository productRepo) {
        this.categoryRepo = categoryRepo;
        this.productRepo = productRepo;
    }

    // ---------------- CATEGORY ----------------
    public Category addCategory(String name) {
        if (name == null || name.isEmpty()) throw new RuntimeException("Category name cannot be empty");
        if (categoryRepo.findByName(name).isPresent()) {
            throw new RuntimeException("Category already exists");
        }
        return categoryRepo.save(new Category(name));
    }

    public List<Category> getAllCategories() {
        return categoryRepo.findAll();
    }

    // ---------------- PRODUCT ----------------
    public Product addProduct(Product product) {
        if (product.getCategoryId() == null || categoryRepo.findById(product.getCategoryId()).isEmpty()) {
            throw new RuntimeException("Invalid category");
        }
        product.setActive(true);
        return productRepo.save(product);
    }

    public List<Product> getProductsByCategory(String categoryId) {
        return productRepo.findByCategoryId(categoryId);
    }

    public Product updatePrice(String id, double price) {
        Product p = productRepo.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));
        p.setPrice(price);
        return productRepo.save(p);
    }

    public Product updateStock(String id, int stock) {
        Product p = productRepo.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));
        p.setStock(stock);
        return productRepo.save(p);
    }

    public Product updateActive(String id, boolean active) {
        Product p = productRepo.findById(id).orElseThrow(() -> new RuntimeException("Product not found"));
        p.setActive(active);
        return productRepo.save(p);
    }

    public void deleteProduct(String id) {
        // validate existence before deletion to provide clear errors
        if (!productRepo.existsById(id)) {
            throw new RuntimeException("Product not found");
        }
        productRepo.deleteById(id);
    }
}
