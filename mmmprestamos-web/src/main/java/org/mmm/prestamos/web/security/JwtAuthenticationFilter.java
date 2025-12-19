package org.mmm.prestamos.web.security;

import lombok.extern.slf4j.Slf4j;
import org.mmm.prestamos.web.config.ApplicationProperties;
import org.mmm.prestamos.web.util.ConstantsUtil;
import org.mmm.sistemas.seguridad.model.dto.LogoutRequest;
import org.mmm.sistemas.seguridad.model.dto.UsuarioDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.filter.OncePerRequestFilter;


import javax.servlet.FilterChain;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
@Slf4j
public class JwtAuthenticationFilter extends OncePerRequestFilter {


    @Autowired
    private ApplicationProperties applicationProperties;

    private final RestTemplate restTemplate = new RestTemplate();

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {

        // Obtener el path del request
        String requestPath = request.getRequestURI();

        // Si el path es "/login", permitir que el flujo del filtro continúe
        if (requestPath.equals("/mmmprestamos/login")
                ||  requestPath.startsWith("/mmmprestamos/css/")
                ||  requestPath.startsWith("/mmmprestamos/assets/")
                ||  requestPath.startsWith("/mmmprestamos/img/")
                ||  requestPath.startsWith("/mmmprestamos/stylesheets/")
                ||  requestPath.startsWith("/mmmprestamos/js/")
        ) {
            chain.doFilter(request, response);
            return;
        }

        HttpSession session = request.getSession(false);

        // Verificar si el token JWT es nulo
        if (session == null || session.getAttribute("jwtToken") == null) {
            log.error("JWT token is null or session is invalid");
            response.sendRedirect("/mmmprestamos/login");
            return;
        }

        if (request.getSession(false) != null && Boolean.TRUE.equals(request.getSession().getAttribute("expired"))) {
            log.error("Session is distroyed");
            if( session.getAttribute("jwtToken") != null) {
                cerrarSesionSeguridad(session, response);
            }
            response.sendRedirect("/login?sessionExpired=true"); // Redirigir al login
            return;
        }

        if(session !=  null && session.getAttribute("jwtToken") != null) {
            String jwtToken = (String) session.getAttribute("jwtToken");
            //request.setAttribute("Authorization", "Bearer " + jwtToken);

            String authorizationHeader  = "Bearer " + jwtToken;

            if ( authorizationHeader .startsWith("Bearer ")) {
                String token = authorizationHeader.substring(7);

                try {
                    // Call the security microservice for JWT validation
                    String validationUrl = applicationProperties.getUrlMicroserviceSeguridad() + "/api/auth/validatejwt"; // Example endpoint
                    HttpHeaders headers = new HttpHeaders();
                    headers.set("Authorization", "Bearer " + token);
                    headers.set("IdSistema",  String.valueOf( ConstantsUtil.SECURITY_ID_SISTEMA_PRESTAMOS) );

                    HttpEntity<Void> requestEntity = new HttpEntity<>(headers);

                    //valida token
                    ResponseEntity<Map<String, Object>> validationResponse =
                            restTemplate.exchange(validationUrl, HttpMethod .GET, requestEntity, new ParameterizedTypeReference<Map<String, Object>>() {});

                    if (validationResponse.getStatusCode().is2xxSuccessful() && validationResponse.getBody() != null) {
                        // Extract user details and authorities from the response
                        String username = (String) validationResponse.getBody().get("username");
                        List<String> roles = (List<String>) validationResponse.getBody().get("roles");
                        List<SimpleGrantedAuthority> authorities = roles.stream()
                                .map(SimpleGrantedAuthority::new)
                                .collect(Collectors.toList());

                        // Create an Authentication object
                        UsernamePasswordAuthenticationToken authentication =
                                new UsernamePasswordAuthenticationToken(username, null, authorities);

                        // Set the Authentication in the Security Context
                        SecurityContextHolder.getContext().setAuthentication(authentication);
                    } else {
                        // JWT validation failed
                        SecurityContextHolder.clearContext();
                        log.error("JWT validation failed");
                        response.sendRedirect("/mmmprestamos/login");
                        return;
                    }

                } catch (Exception e) {
                    // Handle exceptions during communication with the security service
                    SecurityContextHolder.clearContext();
                    log.error("Error validating JWT token", e);
                    response.sendRedirect("/mmmprestamos/login");
                    return;
                }

            }

        }

        chain.doFilter(request, response);

    }

    /*

     */
    private void cerrarSesionSeguridad(HttpSession session, HttpServletResponse response) throws IOException {
        log.info("Invocando microservicio de seguridad antes de cerrar session");
        String jwtToken = (String) session.getAttribute("jwtToken");
        String authorizationHeader = "Bearer " + jwtToken;

        if (authorizationHeader.startsWith("Bearer ")) {
            String token = authorizationHeader.substring(7);

            try {
                // Call the security microservice for JWT validation
                String validationUrl = applicationProperties.getUrlMicroserviceSeguridad() + "/api/auth/validatejwt"; // Example endpoint
                HttpHeaders headers = new HttpHeaders();
                headers.set("Authorization", "Bearer " + token);
                headers.set("IdSistema", String.valueOf(ConstantsUtil.SECURITY_ID_SISTEMA_PRESTAMOS));

                HttpEntity<Void> requestEntity = new HttpEntity<>(headers);

                ResponseEntity<Map<String, Object>> validationResponse =
                        restTemplate.exchange(validationUrl, HttpMethod.GET, requestEntity, new ParameterizedTypeReference<Map<String, Object>>() {
                        });

                if (validationResponse.getStatusCode().is2xxSuccessful() && validationResponse.getBody() != null) {
                    // Extract user details and authorities from the response
                    String username = (String) validationResponse.getBody().get("username");
                    List<String> roles = (List<String>) validationResponse.getBody().get("roles");
                    List<SimpleGrantedAuthority> authorities = roles.stream()
                            .map(SimpleGrantedAuthority::new)
                            .collect(Collectors.toList());

                    // Create an Authentication object
                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(username, null, authorities);

                    // Set the Authentication in the Security Context
                    SecurityContextHolder.getContext().setAuthentication(authentication);

                    //invoca al endpoint de logout
                    UsuarioDto usuario = (UsuarioDto) session.getAttribute("usuario");

                    LogoutRequest logoutRequest = new LogoutRequest();
                    logoutRequest.setIp(usuario.getIp());
                    logoutRequest.setSistemaId(usuario.getSistemaId());
                    logoutRequest.setUsuarioId(usuario.getUsuarioId());
                    logoutRequest.setSesionId(usuario.getSesionId());

                    String url = applicationProperties.getUrlMicroserviceSeguridad() + "/api/auth/logoutexpired";

                    log.info("invocando microservicio de seguridad para logout........................................");
                    HttpEntity<LogoutRequest> entity = new HttpEntity<>(logoutRequest, headers);
                    ResponseEntity<String> responseEntity = restTemplate.exchange(
                            url, HttpMethod.POST, entity, String.class );

                    //new SecurityContextLogoutHandler().logout(request, null, null);

                    session.removeAttribute("jwtToken");
                    session.removeAttribute("usuario");
                    session.invalidate();;
                    log.info("invocacion de endpoint logout exitosa");
                } else {
                    // JWT validation failed
                    SecurityContextHolder.clearContext();
                    log.error("JWT validation failed, no se pudo invocar al endpoint logout del ms de seguridad");
                    response.sendRedirect("/mmmprestamos/login");
                    return;
                }

            } catch (Exception e) {
                // Handle exceptions during communication with the security service
                SecurityContextHolder.clearContext();
                log.error("Error validating JWT token, no se pudo invocar al endpoint logout del ms de seguridad", e);
                response.sendRedirect("/mmmprestamos/login");
                return;
            }

        }
    }



}