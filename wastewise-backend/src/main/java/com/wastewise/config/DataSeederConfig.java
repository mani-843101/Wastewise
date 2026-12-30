package com.wastewise.config;

import com.wastewise.entity.User;
import com.wastewise.entity.enums.Role;
import com.wastewise.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeederConfig {

    private static final Logger log = LoggerFactory.getLogger(DataSeederConfig.class);

    @Bean
    public CommandLineRunner seedDefaultAdmin(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.countByRole(Role.ADMIN) == 0) {
                User admin = new User();
                admin.setEmail("admin@wastewise.gov");
                admin.setPasswordHash(passwordEncoder.encode("Admin@123"));
                admin.setFullName("Municipal Administrator");
                admin.setPhone("9000000001");
                admin.setRole(Role.ADMIN);
                admin.setActive(true);
                userRepository.save(admin);
                log.info("Seeded default ADMIN user: admin@wastewise.gov");
            }
        };
    }
}
