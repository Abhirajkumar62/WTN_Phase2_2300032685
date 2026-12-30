package com.lab.eureka;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.server.EnableEurekaServer;
/** Service registry: every microservice registers here; clients discover instances by name. */
@EnableEurekaServer
@SpringBootApplication
public class EurekaServerApplication { public static void main(String[] a){ SpringApplication.run(EurekaServerApplication.class,a);} }
