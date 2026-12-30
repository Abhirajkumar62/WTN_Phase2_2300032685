package com.lab.gateway;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
/** Single entry point: routes /api/** to services discovered via Eureka (lb:// = load-balanced). */
@EnableDiscoveryClient
@SpringBootApplication
public class ApiGatewayApplication { public static void main(String[] a){ SpringApplication.run(ApiGatewayApplication.class,a);} }
