package com.library.issue;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = {"com.library.common", "com.library.issue"})
@EntityScan("com.library.common.entity")
@EnableJpaRepositories("com.library.common.repository")
public class IssueServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(IssueServiceApplication.class, args);
    }
}
