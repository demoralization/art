package org.artservice.art.controller;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class WebController {

    @GetMapping("/")
    public String index() {
        return "redirect:/login";
    }

    @GetMapping("/login")
    public String login() {
        return "login";
    }

    @GetMapping("/register")
    public String register() {
        return "register";
    }

    @GetMapping("/dashboard")
    public String dashboard(Model model) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated() && !authentication.getName().equals("anonymousUser")) {
            String role = authentication.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
            model.addAttribute("userRole", role);
            return "dashboard";
        }
        return "redirect:/login";
    }

    @GetMapping("/users")
    public String users() {
        return "users";
    }

    @GetMapping("/contests")
    public String contests() {
        return "contests";
    }

    @GetMapping("/profile")
    public String profile() {
        return "profile";
    }

    @GetMapping("/applications")
    public String applications() {
        return "applications";
    }

    @GetMapping("/stats")
    public String stats() {
        return "stats";
    }

    @GetMapping("/about")
    public String about() {
        return "about";
    }
}

