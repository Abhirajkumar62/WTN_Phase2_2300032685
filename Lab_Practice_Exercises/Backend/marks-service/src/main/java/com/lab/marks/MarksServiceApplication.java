package com.lab.marks;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
/** Marks microservice (8083), own database marksdb, Kafka consumer of student-events. */
@EnableDiscoveryClient @SpringBootApplication
public class MarksServiceApplication{public static void main(String[] a){SpringApplication.run(MarksServiceApplication.class,a);}}
