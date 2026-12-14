package com.skillcure.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI skillCureOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("SkillCure Academy Public API")
                        .version("1.0.0")
                        .description("Phase 1 Public Website & Enquiry APIs (without login)")
                        .contact(new Contact()
                                .name("SkillCure Academy Engineering")
                                .email("Skillcureacademy@gmail.com")));
    }
}

