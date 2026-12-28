package com.sgt.easycare;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class EasyCareApplication {

    // Flow: starts Spring Boot, which discovers the API components and prepares the application.
    public static void main(String[] args) {
        SpringApplication.run(EasyCareApplication.class, args);
    }
}
