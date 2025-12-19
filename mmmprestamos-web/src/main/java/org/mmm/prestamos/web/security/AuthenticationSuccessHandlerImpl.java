package org.mmm.prestamos.web.security;

import java.io.IOException;
import java.util.Date;

import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import eu.bitwalker.useragentutils.UserAgent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.SavedRequestAwareAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;



//@Component
public class AuthenticationSuccessHandlerImpl { //extends SavedRequestAwareAuthenticationSuccessHandler {

    private static final Logger log = LoggerFactory.getLogger(AuthenticationSuccessHandlerImpl.class);



   // @Override
   // public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws ServletException, IOException {
//        Usuario usuario = null;
//
//        Object principal = authentication.getPrincipal();
//        if (principal instanceof UserDetailsServiceImpl.UsuarioDetails) {
//            UserDetailsServiceImpl.UsuarioDetails usuarioDetails = (UserDetailsServiceImpl.UsuarioDetails) principal;
//            usuario = usuarioDetails.getUsuario();
//        }
//
//        String userAgentName = request.getHeader("user-agent");
//        UserAgent userAgent = UserAgent.parseUserAgentString(userAgentName);
//
//        String os = userAgent.getOperatingSystem().getName();
//        String browser = userAgent.getBrowser().toString();
//        String ip = request.getHeader("x-forwarded-for");
//
//        if (ip == null) {
//            ip = request.getRemoteAddr();
//        }
//
//        UsuarioSesion sesion = new UsuarioSesion();
//        sesion.setIp(ip);
//        sesion.setFecha(new Date());
//        sesion.setNavegador(browser + " en " + os);
//        sesion.setUsuario(usuario);
//
//        try {
//            usuarioSesionService.insertar(sesion);
//        } catch (Exception e) {
//            log.info("### Error insertando sesion de usuario <- {}", e);
//        }
//
//        super.onAuthenticationSuccess(request, response, authentication);
   // }

}
