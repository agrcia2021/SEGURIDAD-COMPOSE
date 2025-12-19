package org.mmm.prestamos.web.controller;


import javax.servlet.http.Cookie;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;


import org.mmm.prestamos.web.config.ApplicationProperties;
import org.mmm.prestamos.web.util.ConstantsUtil;
import org.mmm.sistemas.seguridad.model.dto.LogoutRequest;
import org.mmm.sistemas.seguridad.model.dto.UsuarioDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.client.RestTemplate;


@Controller
public class LogoutController {
	
	private static final Logger log = LoggerFactory.getLogger(LogoutController.class);

	private final RestTemplate restTemplate = new RestTemplate();

	@Autowired
	private ApplicationProperties applicationProperties;

	@RequestMapping("/exit")
	public void exit(HttpServletRequest request, HttpServletResponse response, HttpSession session) {
		try {
			log.info("realizando logout ........................................");
			//invoca al microservicio de seguridad para  hacer logout
			HttpHeaders headers = new HttpHeaders();
			headers.setContentType(MediaType.APPLICATION_JSON);
			headers.set("Authorization", "Bearer " + (String) session.getAttribute("jwtToken"));
			headers.set("IdSistema", String.valueOf(ConstantsUtil.SECURITY_ID_SISTEMA_PRESTAMOS));

			UsuarioDto usuario = (UsuarioDto) request.getSession().getAttribute("usuario");
			LogoutRequest logoutRequest = new LogoutRequest();
			logoutRequest.setIp(request.getRemoteAddr());
			logoutRequest.setSistemaId(usuario.getSistemaId());
			logoutRequest.setUsuarioId(usuario.getUsuarioId());
			logoutRequest.setSesionId(usuario.getSesionId());

			String url = applicationProperties.getUrlMicroserviceSeguridad() + "/api/auth/logout";

			log.info("invocando microservicio de seguridad ........................................");
			HttpEntity<LogoutRequest> entity = new HttpEntity<>(logoutRequest, headers);
			ResponseEntity<String> responseEntity = restTemplate.exchange(
					url, HttpMethod.POST, entity, String.class );

	        new SecurityContextLogoutHandler().logout(request, null, null);

			request.getSession().removeAttribute("jwtToken");
			request.getSession().removeAttribute("usuario");
			request.getSession().invalidate();
			response.sendRedirect("/mmmprestamos/login");
		} catch (Exception e) {
			log.error("error al realizar logout", e);
			throw new RuntimeException(e);
		}

	}
	
	private void removeCookie(String cookieName, String path, HttpServletResponse response) {
		Cookie cookie = new Cookie(cookieName, "");
		cookie.setPath(path);
		cookie.setMaxAge(0);
		response.addCookie(cookie);
	}
	
}
