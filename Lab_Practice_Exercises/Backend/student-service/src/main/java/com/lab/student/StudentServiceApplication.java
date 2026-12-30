package com.lab.student;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;
/** Student microservice (8081): REST CRUD + JPA/MySQL + validation + Kafka producer + Feign client. */
@EnableDiscoveryClient
@EnableFeignClients
@SpringBootApplication
public class StudentServiceApplication { public static void main(String[] a){ SpringApplication.run(StudentServiceApplication.class,a);} }
