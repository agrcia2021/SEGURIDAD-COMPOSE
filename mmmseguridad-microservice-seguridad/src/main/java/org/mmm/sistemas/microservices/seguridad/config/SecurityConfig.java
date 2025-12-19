package org.mmm.sistemas.microservices.seguridad.config;

import org.mmm.sistemas.microservices.seguridad.jwt.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration; 
import org.springframework.security.config.annotation.web.builders.HttpSecurity;

import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;



@Configuration
@EnableWebSecurity
public class SecurityConfig {

   private final AuthenticationProvider authenticationProvider;
   private final JwtAuthenticationFilter jwtAuthFilter;


    public SecurityConfig( JwtAuthenticationFilter jwtAuthenticationFilter,
            AuthenticationProvider authenticationProvider
    ) {
        this.authenticationProvider = authenticationProvider;
        this.jwtAuthFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
           // .csrf(withDefaults()) // Explicitly enable CSRF protection
                .csrf( c -> c.disable() )
                .authorizeHttpRequests( (authz) -> authz
                        // 🔓 ACTUATOR
                        .requestMatchers("/actuator/**").permitAll()
                        .requestMatchers("/mmmsistemas/microservices/seguridad/v1/api/auth/login").permitAll()
                    .anyRequest().authenticated()
             )
            .sessionManagement( (session) -> session
                    .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .authenticationProvider(authenticationProvider)
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);


        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

}