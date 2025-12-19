package org.mmm.prestamos.web.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import org.mmm.prestamos.web.config.ApplicationProperties;
import org.mmm.prestamos.web.controller.helper.ResponseMessage;

import org.mmm.prestamos.web.security.RecaptchaService;

import org.mmm.sistemas.seguridad.model.dto.LoginRequest;
import org.mmm.sistemas.seguridad.model.dto.LoginResponse;


import org.mmm.sistemas.seguridad.model.dto.UsuarioDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;


import javax.servlet.http.HttpServletRequest;



import static org.mmm.prestamos.web.util.ConstantsUtil.*;


@Controller
public class LoginController {

    @Autowired
    private RecaptchaService recaptchaService;

    private static final Logger log = LoggerFactory.getLogger(LoginController.class);

    @Autowired
    private ApplicationProperties applicationProperties;

    private final RestTemplate restTemplate = new RestTemplate();

    @GetMapping("/login")
    public String loginPage() {
        return "login";
    }


    @PostMapping(value = "/login",  produces = MediaType.APPLICATION_JSON_VALUE,  consumes = MediaType.APPLICATION_JSON_VALUE )
    public @ResponseBody ResponseMessage	login (@RequestBody UsuarioDto user, HttpServletRequest request) throws JsonProcessingException {

        //  VALIDAR CAPTCHA
        if (user.getRecaptchaToken() == null || user.getRecaptchaToken().isEmpty()) {
            return new ResponseMessage(
                    "ERROR",
                    "Debe validar el captcha",
                    null
            );
        }

        boolean captchaValido = recaptchaService.validateCaptcha(user.getRecaptchaToken());

        if (!captchaValido) {
            return new ResponseMessage(
                    "ERROR",
                    "Captcha inválido o expirado",
                    null
            );
        }


        String url = applicationProperties.getUrlMicroserviceSeguridad() + "/api/auth/login";
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setCodigo(user.getCodigo());
        loginRequest.setPassword(user.getContrasena1());
        loginRequest.setIp(request.getRemoteAddr());
        loginRequest.setSistemaId(SECURITY_ID_SISTEMA_PRESTAMOS);

        try {
            log.info("Autenticando usuario ........................................");
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            log.info("invocando microservicio de seguridad ........................................");
            HttpEntity<LoginRequest> entity = new HttpEntity<>(loginRequest, headers);
            ResponseEntity<LoginResponse> responseEntity = restTemplate.exchange(
                    url, HttpMethod.POST, entity, LoginResponse.class );

            // Obtener el token y usuario
            String jwtToken = responseEntity.getBody().getToken();
            UsuarioDto usuarioDTO = responseEntity.getBody().getUsuario();

            request.getSession().setAttribute("jwtToken", jwtToken);
            request.getSession().setAttribute("usuario", usuarioDTO);

            return new ResponseMessage("SUCCESS", "Login successful", usuarioDTO);

        } catch (HttpClientErrorException | HttpServerErrorException ex) {
            log.error("Error al autenticar: ", ex);
            String errorMessage = null;
            int code = ex.getStatusCode().value();

            if (code == HttpStatus.UNAUTHORIZED.value()) {
                errorMessage = "Usuario y/o contraseña incorrectos.";
            } else if (code == HttpStatus.LOCKED.value()) {
                errorMessage = "Usuario bloqueado. Por favor, contacte al administrador.";
            } else if (code == HttpStatus.NOT_FOUND.value()) {
                errorMessage = "Usuario no encontrado. Por favor, verifique su usuario.";
            } else {
                errorMessage = "Ocurrió un error al autenticar. Intente nuevamente.";
            }
            return new ResponseMessage("ERROR", errorMessage, null);
        } catch (Exception e) {
            // Otros errores
            String errorMessage = "Ocurrió un error inesperado. Intente en unos minutos.";
            log.error("Excepcion al autenticar: ", e);
            return new ResponseMessage("ERROR", errorMessage, null);
        }

    }


}