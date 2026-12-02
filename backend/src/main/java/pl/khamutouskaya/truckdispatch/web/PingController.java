package pl.khamutouskaya.truckdispatch.web;

import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PingController {

    @SecurityRequirements
    @GetMapping("/api/ping")
    public String ping() {
        return "pong";
    }
}