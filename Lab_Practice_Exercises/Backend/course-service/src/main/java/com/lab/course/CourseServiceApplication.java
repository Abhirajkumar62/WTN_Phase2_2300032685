package com.lab.course;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
/** Course microservice (8082), own database coursedb. */
@EnableDiscoveryClient @SpringBootApplication
public class CourseServiceApplication{public static void main(String[] a){SpringApplication.run(CourseServiceApplication.class,a);}}
