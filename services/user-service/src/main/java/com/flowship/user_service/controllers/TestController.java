package com.flowship.user_service.controllers;


import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/user/test")
public class TestController {

    @Value("${flowship.message}")
    private String message;

    @GetMapping("/message")
    public String getConfig() {
        return message;
    }

}
