package com.truehand.config;

import com.truehand.security.FirebaseAuthenticationFilter;
import java.util.Arrays;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableWebSecurity
@org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final FirebaseAuthenticationFilter firebaseAuthenticationFilter;
    private final com.truehand.security.ApiRateLimitFilter apiRateLimitFilter;

    @Bean
    public org.springframework.boot.web.servlet.FilterRegistrationBean<FirebaseAuthenticationFilter> firebaseServletRegistration() {
        var registration = new org.springframework.boot.web.servlet.FilterRegistrationBean<>(
            firebaseAuthenticationFilter
        );
        registration.setEnabled(false);
        return registration;
    }

    @Bean
    public org.springframework.boot.web.servlet.FilterRegistrationBean<com.truehand.security.ApiRateLimitFilter> rateLimitServletRegistration() {
        var registration = new org.springframework.boot.web.servlet.FilterRegistrationBean<>(
            apiRateLimitFilter
        );
        registration.setEnabled(false);
        return registration;
    }

    @Value(
        "${cors.allowed-origins:http://localhost:3000,http://localhost:8080,http://localhost:8081,http://localhost:19006}"
    )
    private String allowedOriginsConfig;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http.cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .exceptionHandling(errors ->
                errors
                    .authenticationEntryPoint((request, response, exception) -> {
                        response.setStatus(401);
                        response.setContentType("application/json");
                        response.getWriter().write("{\"error\":\"Authentication required\"}");
                    })
                    .accessDeniedHandler((request, response, exception) -> {
                        response.setStatus(403);
                        response.setContentType("application/json");
                        response.getWriter().write("{\"error\":\"Access denied\"}");
                    })
            )
            .authorizeHttpRequests(auth ->
                auth
                    .requestMatchers("/api/auth/register", "/api/auth/login")
                    .denyAll()
                    .requestMatchers(HttpMethod.POST, "/api/auth/firebase-login")
                    .permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/payment/webhook")
                    .permitAll()
                    .requestMatchers(HttpMethod.GET, "/actuator/health", "/actuator/health/**")
                    .permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/questions/product/*")
                    .permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/products/*/view")
                    .authenticated()
                    .requestMatchers(HttpMethod.GET, "/api/products/image-search/history")
                    .authenticated()
                    .requestMatchers(HttpMethod.POST, "/api/products/image-search")
                    .authenticated()
                    .requestMatchers(HttpMethod.GET, "/api/products/**")
                    .permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/categories/**")
                    .permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/reviews/**")
                    .permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/community/commissions")
                    .authenticated()
                    .requestMatchers(HttpMethod.GET, "/api/community/**")
                    .permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/social/**")
                    .permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/products/**")
                    .hasAnyRole("SELLER", "ADMIN")
                    .requestMatchers(HttpMethod.PUT, "/api/products/**")
                    .hasAnyRole("SELLER", "ADMIN")
                    .requestMatchers(HttpMethod.DELETE, "/api/products/**")
                    .hasAnyRole("SELLER", "ADMIN")
                    .requestMatchers(HttpMethod.POST, "/api/categories/**")
                    .hasRole("ADMIN")
                    .requestMatchers(HttpMethod.PUT, "/api/categories/**")
                    .hasRole("ADMIN")
                    .requestMatchers(HttpMethod.DELETE, "/api/categories/**")
                    .hasRole("ADMIN")
                    .requestMatchers("/api/seller/**")
                    .hasAnyRole("SELLER", "ADMIN")
                    .requestMatchers("/api/admin/**")
                    .hasRole("ADMIN")
                    .requestMatchers(HttpMethod.POST, "/api/promo/quote")
                    .authenticated()
                    .requestMatchers(HttpMethod.POST, "/api/promo")
                    .hasAnyRole("SELLER", "ADMIN")
                    .requestMatchers(HttpMethod.DELETE, "/api/promo/**")
                    .hasAnyRole("SELLER", "ADMIN")
                    .requestMatchers("/api/delivery/**")
                    .hasAnyRole("DELIVERY", "ADMIN")
                    .requestMatchers("/ws/**")
                    .permitAll()
                    .requestMatchers("/error")
                    .permitAll()
                    .requestMatchers("/h2-console/**")
                    .denyAll()
                    .anyRequest()
                    .authenticated()
            )
            .addFilterBefore(
                firebaseAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            )
            .addFilterAfter(apiRateLimitFilter, FirebaseAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        List<String> allowedOrigins = Arrays.stream(allowedOriginsConfig.split(","))
            .map(String::trim)
            .filter(origin -> !origin.isEmpty())
            .toList();

        configuration.setAllowedOrigins(allowedOrigins);
        configuration.setAllowedMethods(
            Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        );
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
