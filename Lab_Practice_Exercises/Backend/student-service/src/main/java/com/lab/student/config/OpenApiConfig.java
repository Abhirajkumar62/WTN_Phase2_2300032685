package com.lab.student.config;
import io.swagger.v3.oas.models.*;
import io.swagger.v3.oas.models.info.*;
import org.springframework.context.annotation.*;
/** Springdoc OpenAPI metadata shown in Swagger UI. */
@Configuration
public class OpenApiConfig {
 @Bean public OpenAPI studentOpenAPI(){
  return new OpenAPI().info(new Info().title("Student Service API")
   .description("WTN Lab: Spring REST + JPA + MySQL student microservice")
   .version("1.0.0").contact(new Contact().name("WTN Phase 2 Lab"))); }
}
