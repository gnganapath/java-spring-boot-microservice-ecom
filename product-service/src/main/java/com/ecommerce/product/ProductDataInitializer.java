package com.ecommerce.product;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ProductDataInitializer {

    @Bean
    CommandLineRunner initializeProducts(ProductRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                repository.saveAll(List.of(
                    new Product(1L, "Everyday ceramic mug", "Home", "A hand-finished mug for slow mornings and long afternoons.", new BigDecimal("24.00"), null),
                    new Product(2L, "Linen market tote", "Accessories", "A sturdy, easy-carry tote made for the daily essentials.", new BigDecimal("32.00"), null),
                    new Product(3L, "Botanical candle", "Home", "A softly scented candle with notes of cedar and wild herbs.", new BigDecimal("28.00"), null),
                    new Product(4L, "Daily journal", "Stationery", "A lay-flat notebook for lists, ideas, and everything in between.", new BigDecimal("18.00"), null),
                    new Product(5L, "Stoneware serving bowl", "Home", "A versatile stoneware bowl made for sharing and everyday meals.", new BigDecimal("46.00"), null),
                    new Product(6L, "Cotton hand towel", "Textiles", "A soft, absorbent cotton towel in a timeless natural weave.", new BigDecimal("16.00"), null),
                    new Product(7L, "Pocket comb", "Accessories", "A compact, durable comb designed to go wherever you do.", new BigDecimal("12.00"), null),
                    new Product(8L, "Reusable glass bottle", "Accessories", "A simple glass bottle with a secure, easy-grip lid.", new BigDecimal("22.00"), null)
                ));
            }
        };
    }
}

