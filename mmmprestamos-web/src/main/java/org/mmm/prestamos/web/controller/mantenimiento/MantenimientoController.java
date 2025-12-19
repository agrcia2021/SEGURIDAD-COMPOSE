package org.mmm.prestamos.web.controller.mantenimiento;

import org.mmm.prestamos.web.config.ApplicationProperties;
import org.mmm.prestamos.web.controller.GeneralController;
import org.mmm.prestamos.web.controller.helper.ResponseMessage;
import org.mmm.prestamos.web.util.ConstantsUtil;
import org.mmm.sistemas.seguridad.model.dto.ParametroDto;
import org.mmm.sistemas.seguridad.model.dto.UsuarioBusquedaDto;
import org.mmm.sistemas.seguridad.model.dto.UsuarioDto;
import org.mmm.sistemas.seguridad.model.entity.Roles;
import org.mmm.sistemas.seguridad.model.entity.UsuarioRolPermiso;
import org.mmm.sistemas.seguridad.model.entity.Usuarios;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import javax.servlet.http.HttpServletRequest;
import java.util.ArrayList;
import java.util.List;

import static org.mmm.prestamos.web.util.ConstantsUtil.SECURITY_ID_ROL_USUARIO_ESTANDARD;

@Controller
public class MantenimientoController extends GeneralController {

    @Autowired
    private ApplicationProperties applicationProperties;

    private final RestTemplate restTemplate = new RestTemplate();

    @GetMapping("/mantenimiento")
    public String goMantenimientoPage(Model model, HttpServletRequest request)  {
        log.info("GO TO MANTENIMIENTO PAGE.......");
        model.addAttribute("urlPrestamosMs",  super.getUrlMicroservicePrestamos());
        return "mantenimiento";
    }


    @PostMapping(value = "/mantenimiento/list/users" , produces = MediaType.APPLICATION_JSON_VALUE, consumes = MediaType.APPLICATION_JSON_VALUE )
    public @ResponseBody ResponseMessage listarUsuarios (@RequestBody UsuarioBusquedaDto filtroBusqueda, HttpServletRequest request) {
        String URL = applicationProperties.getUrlMicroserviceSeguridad() + "/api/user/list/bySystem";

        try {
            log.info("listando usuarios. ........................................");
            filtroBusqueda.setSistemaId(ConstantsUtil.SECURITY_ID_SISTEMA_PRESTAMOS);
            String jwtToken = (String) request.getSession().getAttribute("jwtToken");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            //setea header con el token jwt
            headers.set("Authorization", "Bearer " + jwtToken);
            headers.set("IdSistema", String.valueOf(ConstantsUtil.SECURITY_ID_SISTEMA_PRESTAMOS));

            log.info("invocando microservicio de seguridad para listar usuarios ........................................");
            filtroBusqueda.setIp(request.getRemoteAddr());
            HttpEntity<UsuarioBusquedaDto> entity = new HttpEntity<>(filtroBusqueda, headers);
            ResponseEntity<List> responseEntity = restTemplate.exchange(URL, HttpMethod.POST, entity, List.class );
            List<Usuarios> lstUsuarios = responseEntity.getBody()!=null ? (List<Usuarios>)responseEntity.getBody() : new ArrayList<>();
            return new ResponseMessage("SUCCESS", null, lstUsuarios);
        } catch (Exception e) {
            log.error("Error al listar usuarios", e);
            return new ResponseMessage("ERROR", e.getMessage(), null);
        }

    }

    @SuppressWarnings({ "rawtypes", "unchecked" })
    @GetMapping(value = "/mantenimiento/parametros/list/rango" , produces = MediaType.APPLICATION_JSON_VALUE)
    public @ResponseBody ResponseMessage listarParametrosPorRango (@RequestParam("codigoIni") String codigoIni, 
                                                                   @RequestParam("codigoFin") String codigoFin, 
                                                                    HttpServletRequest request) {
        String URL = applicationProperties.getUrlMicroserviceSeguridad() + "/api/params/list/byrange?codigoIni=" + codigoIni 
                            + "&codigoFin=" + codigoFin;
        try {
            log.info("listando parametros. ........................................");            
            String jwtToken = (String) request.getSession().getAttribute("jwtToken");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            //setea header con el token jwt
            headers.set("Authorization", "Bearer " + jwtToken);
            headers.set("IdSistema", String.valueOf(ConstantsUtil.SECURITY_ID_SISTEMA_PRESTAMOS));

            log.info("invocando microservicio de seguridad para listar parametros ........................................");
            HttpEntity entity = new HttpEntity(headers);
            ResponseEntity<List> responseEntity = restTemplate.exchange(URL, HttpMethod.GET, entity, List.class );
            List<ParametroDto> lstParametros = responseEntity.getBody()!=null ? (List<ParametroDto>)responseEntity.getBody() : new ArrayList<>();
            return new ResponseMessage("SUCCESS", null, lstParametros);
        } catch (Exception e) {
            log.error("Error al listar parametros", e);
            return new ResponseMessage("ERROR", e.getMessage(), null);
        }                                                                        
    }

    @PostMapping(value = "/mantenimiento/usuarios/register", produces = MediaType.APPLICATION_JSON_VALUE, consumes = MediaType.APPLICATION_JSON_VALUE)
    public @ResponseBody ResponseMessage registrarUsuario(@RequestBody UsuarioDto usuarioDto, HttpServletRequest request) {
        String url = applicationProperties.getUrlMicroserviceSeguridad() + "/api/user/register";
        try {
            String jwtToken = (String) request.getSession().getAttribute("jwtToken");
            UsuarioDto usuarioSession = (UsuarioDto)request.getSession().getAttribute("usuario");
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + jwtToken);
            headers.set("IdSistema", String.valueOf(ConstantsUtil.SECURITY_ID_SISTEMA_PRESTAMOS));

            usuarioDto.setIp(request.getRemoteAddr());
            usuarioDto.setSistemaId(ConstantsUtil.SECURITY_ID_SISTEMA_PRESTAMOS);

            if(usuarioDto.getUsuarioId()== -1){
                log.info("Insertando usuario desde mantenimiento...");
                usuarioDto.setUsuarioCreacion(usuarioSession.getUsuarioId());
                usuarioDto.setUsuarioId(null);
                //roles
                Roles  usuarioRoles = new Roles();
                usuarioRoles.setRolId(SECURITY_ID_ROL_USUARIO_ESTANDARD);
                List<Roles> lstRoles = new ArrayList<>();
                lstRoles.add(usuarioRoles);
                usuarioDto.setListRoles(lstRoles);
                //permisos
                List<UsuarioRolPermiso> lstRolPermisos = new ArrayList<>();
                UsuarioRolPermiso usuarioRolPermiso = new UsuarioRolPermiso();
                usuarioRolPermiso.setRolId(SECURITY_ID_ROL_USUARIO_ESTANDARD);
                if(usuarioDto.getParametroIdTipoUsuario().intValue() == ConstantsUtil.SECURITY_ID_PARAMETRO_TIPO_USUARIO_ADMINISTRATIVO) {
                    usuarioRolPermiso.setPermisoId(ConstantsUtil.SECURITY_ID_PERMISO_USUARIO_ADMINISTRATIVO);
                } else if(usuarioDto.getParametroIdTipoUsuario().intValue() == ConstantsUtil.SECURITY_ID_PARAMETRO_TIPO_USUARIO_CLIENTE) {
                    usuarioRolPermiso.setPermisoId(ConstantsUtil.SECURITY_ID_PERMISO_USUARIO_CLIENTE);
                }
                usuarioRolPermiso.setRecursoId(ConstantsUtil.SECURITY_ID_RECURSO_MODULO_WEB_PRESTAMOS);
                lstRolPermisos.add(usuarioRolPermiso);
                usuarioDto.setListUsuarioRolPermiso(lstRolPermisos);


            }else {
                log.info("Actualizando usuario desde mantenimiento...");
                usuarioDto.setUsuarioModificacion(usuarioSession.getUsuarioId());
                url = applicationProperties.getUrlMicroserviceSeguridad() + "/api/user/update";
            }

            log.info("Invocando microservicio de seguridad para grabar datos de usuario...");
            HttpEntity<UsuarioDto> entity = new HttpEntity<>(usuarioDto, headers);
            ResponseEntity<Usuarios> responseEntity = restTemplate.exchange(url, HttpMethod.POST, entity, Usuarios.class);
            log.info("Usuario registado/actualizado exitosamente...");
            return new ResponseMessage("SUCCESS", null, null);

        } catch (Exception e) {
            log.error("Error al registrar usuario", e);
            return new ResponseMessage("ERROR", "Error al registrar el usuario. Intente en unos minutos.", null);
        }
    }

    @GetMapping(value = "/mantenimiento/get/user/{userId}", produces = MediaType.APPLICATION_JSON_VALUE)
    public @ResponseBody ResponseMessage obtenerUsuarioPorId(@PathVariable("userId") Integer userId, HttpServletRequest request) {
        String url = applicationProperties.getUrlMicroserviceSeguridad() + "/api/user/get";
        try {
            log.info("Obteniendo usuario con ID: {}", userId);
            String jwtToken = (String) request.getSession().getAttribute("jwtToken");
            UsuarioDto usuarioSession = (UsuarioDto)request.getSession().getAttribute("usuario");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + jwtToken);
            headers.set("IdSistema", String.valueOf(ConstantsUtil.SECURITY_ID_SISTEMA_PRESTAMOS));

            UsuarioDto usuarioDto = new UsuarioDto();
            usuarioDto.setUsuarioCreacion(usuarioSession.getUsuarioId());
            usuarioDto.setSistemaId(ConstantsUtil.SECURITY_ID_SISTEMA_PRESTAMOS);
            usuarioDto.setIp(request.getRemoteAddr());
            usuarioDto.setUsuarioId(userId);

            HttpEntity<UsuarioDto> entity = new HttpEntity<>(usuarioDto, headers);

            ResponseEntity<UsuarioDto> responseEntity = restTemplate.exchange(url, HttpMethod.POST, entity, UsuarioDto.class);

            UsuarioDto usuario = responseEntity.getBody();
            if (usuario != null) {
                return new ResponseMessage("SUCCESS", null, usuario);
            } else {
                return new ResponseMessage("ERROR", "No se encontró el usuario", null);
            }
        } catch (Exception e) {
            log.error("Error al obtener usuario", e);
            return new ResponseMessage("ERROR", "Error al obtener el usuario. Intente en unos minutos.", null);
        }
    }

    @PostMapping(value = "/mantenimiento/usuarios/delete", produces = MediaType.APPLICATION_JSON_VALUE, consumes = MediaType.APPLICATION_JSON_VALUE)
    public @ResponseBody ResponseMessage eliminarUsuario(@RequestBody UsuarioDto usuarioDto, HttpServletRequest request) {
        String url = applicationProperties.getUrlMicroserviceSeguridad() + "/api/user/delete";
        try {
            log.info("Eliminando usuario desde mantenimiento...");
            String jwtToken = (String) request.getSession().getAttribute("jwtToken");
            UsuarioDto usuarioSession = (UsuarioDto) request.getSession().getAttribute("usuario");

            usuarioDto.setUsuarioEliminacion(usuarioSession.getUsuarioId());
            usuarioDto.setIp(request.getRemoteAddr());
            usuarioDto.setSistemaId(ConstantsUtil.SECURITY_ID_SISTEMA_PRESTAMOS);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + jwtToken);
            headers.set("IdSistema", String.valueOf(ConstantsUtil.SECURITY_ID_SISTEMA_PRESTAMOS));

            HttpEntity<UsuarioDto> entity = new HttpEntity<>(usuarioDto, headers);
            ResponseEntity<?> responseEntity = restTemplate.exchange(url, HttpMethod.POST, entity, Object.class);
            log.info("Usuario eliminado exitosamente...");
            return new ResponseMessage("SUCCESS", null, null);
        } catch (Exception e) {
            log.error("Error al eliminar usuario", e);
            return new ResponseMessage("ERROR", "Error al eliminar el usuario. Intente en unos minutos.", null);
        }
    }


}
