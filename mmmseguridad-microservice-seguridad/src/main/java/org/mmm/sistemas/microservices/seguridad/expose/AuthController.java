package org.mmm.sistemas.microservices.seguridad.expose;


import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.mmm.sistemas.seguridad.model.dto.LoginRequest;
import org.mmm.sistemas.seguridad.model.dto.LoginResponse;

import java.util.HashMap;
import java.util.Map;

import org.mmm.sistemas.microservices.seguridad.exception.BlockedUserException;
import org.mmm.sistemas.microservices.seguridad.exception.ResourceNotFoundException;
import org.mmm.sistemas.microservices.seguridad.exception.UnauthorizedException;
import org.mmm.sistemas.microservices.seguridad.services.AuthService;
import org.mmm.sistemas.microservices.seguridad.services.JwtService;
import org.mmm.sistemas.seguridad.model.dto.LogoutRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/mmmsistemas/microservices/seguridad/v1/api/auth")
@Slf4j
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody @Valid LoginRequest loginRequest) {        
        LoginResponse response;
        log.info("Iniciando autenticación de usuario");
        try {
            response = authService.login(loginRequest);
        } catch (ResourceNotFoundException e) {
            log.error("Error al autenticar usuario", e);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new LoginResponse(e.getMessage()));            
        } catch (BlockedUserException e) {
            log.error("Error al autenticar usuario", e);
            return ResponseEntity.status(HttpStatus.LOCKED).body(new LoginResponse(e.getMessage()));
        } catch (UnauthorizedException e) {
            String men = e.getMessage();
            log.error("Error al autenticar usuario", e);
            LoginResponse loginResponse = new LoginResponse(men);
            ResponseEntity<LoginResponse> res= ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(loginResponse);
            return res;
            //return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new LoginResponse(e.getMessage()));
        }catch (Exception e) {
            log.error("Error al autenticar usuario", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new LoginResponse(e.getMessage()));
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<String> logout(@RequestBody @Valid LogoutRequest request) {
        log.info("Iniciando cierre de sesion....................");
        authService.logout(request);
        return ResponseEntity.ok("Sesion cerrada exitosamente");
    }

    @PostMapping("/logoutexpired")
    public ResponseEntity<String> logoutByExpiredSession(@RequestBody @Valid LogoutRequest request) {
        log.info("Iniciando cierre de sesion por session expirada....................");
        authService.logoutByExpiredSession(request);
        return ResponseEntity.ok("Sesion cerrada exitosamente");
    }

    @PostMapping("/refresh-token")
    public ResponseEntity<LoginResponse> refreshToken(@RequestHeader("Authorization") String authHeader) {
        String token = authHeader.replace("Bearer ", "");
        LoginResponse response = authService.refreshToken(token);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/validatejwt")
    public ResponseEntity<Map<String, Object>> validateToken(@RequestHeader("Authorization") String authorizationHeader,
                                            @RequestHeader("IdSistema") String idSistema ) {
        log.info("Iniciando validacion de token jwt ....................");
        Map<String, Object> mapError = new HashMap<>();
        mapError.put("message", "Invalid JWT");

        Map<String, Object> mapErrorHeader = new HashMap<>();
        mapError.put("message", "Missing or invalid Authorization header");

        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            String jwtToken = authorizationHeader.substring(7);
            String username = null;
            Map<String, Object> response = new HashMap<>();

      
            try {
                username = jwtService.extractUsername(jwtToken);

                if (username != null && SecurityContextHolder.getContext().getAuthentication() != null) {
                    UserDetails userDetails = this.userDetailsService.loadUserByUsername(username + "_" + idSistema);

                    if (jwtService.isTokenValid(jwtToken, userDetails)) {
                        response.put("username", username);
                        response.put("roles", userDetails.getAuthorities());
                        response.put("idSistema", idSistema);
                       
                        return ResponseEntity.ok(response);                    
                    }else {
                        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(mapError);
                    }
        
               
                }else {
                    return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(mapError);
                }
                                
            } catch (Exception e) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(mapError);
            }
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(mapErrorHeader);
        }
    }
    
}