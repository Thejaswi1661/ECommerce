package com.example.ecom.repository;



import com.example.ecom.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByName(String email);
    Optional<User> findByEmail(String email);
}
