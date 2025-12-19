package org.mmm.sistemas.microservices.seguridad.services;

import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;

import jakarta.validation.Valid;
import org.mmm.sistemas.microservices.seguridad.exception.BlockedUserException;
import org.mmm.sistemas.microservices.seguridad.exception.ResourceNotFoundException;
import org.mmm.sistemas.microservices.seguridad.exception.UnauthorizedException;
import org.mmm.sistemas.microservices.seguridad.repository.*;
import org.mmm.sistemas.microservices.seguridad.utils.Constantes;
import org.mmm.sistemas.seguridad.model.dto.LoginRequest;
import org.mmm.sistemas.seguridad.model.dto.LoginResponse;
import org.mmm.sistemas.seguridad.model.dto.LogoutRequest;
import org.mmm.sistemas.seguridad.model.dto.UsuarioDto;
import org.mmm.sistemas.seguridad.model.entity.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final SesionRepository sesionRepository;
    private final IntentoAccesoRepository intentoAccesoRepository;
    private final UsuarioSistemaRepository usuarioSistemaRepository;
    private final JwtService jwtService;
    private final UsuarioRolRepository usuarioRolRepository;
    private final UsuarioRolPermisoRepository usuarioRolPermisoRepository;
    private final AuditoriaRepository auditoriaRepository;

    @Transactional
    public LoginResponse login(LoginRequest request) throws ResourceNotFoundException, BlockedUserException, UnauthorizedException {        
        
        //busqueda total por codigo de usuario
        List<Usuarios> usuarios = usuarioRepository.findByCodigo(request.getCodigo());
        if(usuarios==null || usuarios.isEmpty()) {
            throw new ResourceNotFoundException(Constantes.SECURITY_USUARIO_NO_ENCONTRADO);
        }                

        Usuarios usuario = null;
        UsuarioSistema usuarioSistema = null;
        boolean existeUsuarioSistema = false;
        for(int i=0; i<usuarios.size(); i++) {
             usuario = usuarios.get(i);
            //si existe por codigo verifica si existe para el sisteme indicado
            usuarioSistema = usuarioSistemaRepository.findByUsuarioIdAndSistemaIdAndEstado(usuario.getUsuarioId(), request.getSistemaId(), Constantes.ESTADO_ACTIVO);
            if(usuarioSistema!=null) {
                existeUsuarioSistema = true;
                break;
            }                                
        }

        if (! existeUsuarioSistema ) { 
            throw new ResourceNotFoundException(Constantes.SECURITY_USUARIO_NO_ENCONTRADO);            
        }

        //si existe por sistema verifica si esta bloqueado
        if(usuarioSistema.getActivo().equals(Constantes.USUARIO_BLOQUEADO)) {
            throw new BlockedUserException(Constantes.SECURITY_USUARIO_BLOQUEADO);
        }
        
        //valida la contraseña
        Integer numContraseña = usuario.getNumReestablecerContrasena();
        String contraseña = "";

        if( numContraseña.intValue() ==  0 ) {
            contraseña = usuario.getContrasena1();
        } else if( numContraseña.intValue() == 1 ) {
            contraseña = usuario.getContrasena2();
        } else if( numContraseña.intValue() == 2 ) {
            contraseña = usuario.getContrasena3();
        }
        log.info("Validando Contraseña.............. ");
        boolean contraseñaValida = passwordEncoder.matches(request.getPassword(), contraseña);

        IntentosAcceso intento = new IntentosAcceso();
        intento.setUsuarioId(usuario.getUsuarioId());
        intento.setCodigoUsuario(usuario.getCodigo());
        intento.setFechaIntento(new Date());
        intento.setExitoso(contraseñaValida);
        intento.setIp(request.getIp());
        intento.setEstado(Constantes.ESTADO_ACTIVO);
        intento.setUsuarioCreacion(usuario.getUsuarioId());
        intentoAccesoRepository.save(intento);

        if (!contraseñaValida) {
            throw new UnauthorizedException(Constantes.SECURITY_USUARIO_ACCESO_INVALIDO);
        }

        String token = jwtService.generateToken(usuario);
        log.info("Token generado exitosamente.............. ");

        log.info("Registrando datos de sesion.............. ");
        Sesiones sesion = new Sesiones();
        sesion.setUsuarioId(usuario.getUsuarioId());
        sesion.setSistemaId(request.getSistemaId());
        sesion.setTokenAcceso(token);
        sesion.setFechaInicio(new Date());
        sesion.setFechaExpiracion(java.sql.Timestamp.valueOf(LocalDateTime.now().plusHours(2)));
        sesion.setIp(request.getIp());
        sesion.setEstado(Constantes.ESTADO_ACTIVO);
        sesion.setUsuarioCreacion(usuario.getUsuarioId());
        Sesiones sesRes = sesionRepository.save(sesion);

        log.info("Registrando Auditoria...............................");
        Auditoria auditoria = new Auditoria();
        auditoria.setUsuarioId(usuario.getUsuarioId());
        auditoria.setSistemaId(request.getSistemaId());
        auditoria.setAccion(Constantes.AUDITORIA_ACCION_LOGIN_USUARIO);
        auditoria.setDetalle(Constantes.AUDITORIA_DETALLE_LOGIN_USUARIO + " - USUARIO LOGUEADO: " + request.getCodigo());
        auditoria.setFecha(new java.util.Date());
        auditoria.setIp(request.getIp());
        auditoria.setUsuarioCreacion(usuario.getUsuarioId());
        auditoria.setFechaCreacion(new Date());
        auditoria.setEstado(Constantes.ESTADO_ACTIVO);
        auditoriaRepository.save(auditoria);

        UsuarioDto usuarioDto = new UsuarioDto();
        usuarioDto.setUsuarioId(usuario.getUsuarioId());
        usuarioDto.setCodigo(usuario.getCodigo());
        usuarioDto.setNombres(usuario.getNombres());
        usuarioDto.setApellidos(usuario.getApellidos());
        usuarioDto.setCongregacionId(usuario.getCongregacionId());
        usuarioDto.setPersonaId(usuario.getPersonaId());    
        usuarioDto.setZonaId(usuario.getZonaId());
        usuarioDto.setParametroIdTipoUsuario(usuario.getParametroIdTipoUsuario());
        usuarioDto.setParametroIdTipoCliente(usuario.getParametroIdTipoCliente());
        usuarioDto.setListUsuarioRol(usuarioRolRepository.findByUsuarioIdAndEstado(usuario.getUsuarioId(), Constantes.ESTADO_ACTIVO));
        usuarioDto.setListUsuarioRolPermiso(usuarioRolPermisoRepository.findByUsuarioId(usuario.getUsuarioId()));   
        usuarioDto.setSistemaId(request.getSistemaId());
        usuarioDto.setSesionId(sesRes.getSesionId());

        log.info("Datos de sesion registrados exitosamente.............. ");
        log.info("Login exitosamente.............. ");
        return new LoginResponse(usuarioDto, token, Constantes.SECURITY_USUARIO_LOGIN_EXITOSO );

    }


    @Transactional
    public void logout(@Valid LogoutRequest request) {
        Sesiones sesion = sesionRepository.findBySesionIdAndEstado(request.getSesionId(), Constantes.ESTADO_ACTIVO)
                .orElseThrow(() -> new RuntimeException("Sesión no encontrada o ya cerrada"));
        sesion.setEstado(Constantes.ESTADO_INACTIVO);
        sesion.setFechaExpiracion(new Date());
        sesion.setFechaModificacion(new Date());
        sesion.setUsuarioModificacion(request.getUsuarioId());
        sesionRepository.save(sesion);

        //auditoria
        log.info("Registrando Auditoria...............................");
        Auditoria auditoria = new Auditoria();
        auditoria.setUsuarioId(request.getUsuarioId());
        auditoria.setSistemaId(request.getSistemaId());
        auditoria.setAccion(Constantes.AUDITORIA_ACCION_LOGOUT_USUARIO);
        auditoria.setDetalle(Constantes.AUDITORIA_DETALLE_LOGOUT_USUARIO + " - CODIGO DE USUARIO: " + request.getCodigo());
        auditoria.setFecha(new java.util.Date());
        auditoria.setIp(request.getIp());
        auditoria.setUsuarioCreacion(request.getUsuarioId());
        auditoria.setFechaCreacion(new Date());
        auditoria.setEstado(Constantes.ESTADO_ACTIVO);
        auditoriaRepository.save(auditoria);

        log.info("Registro de logout exitosamente.............. ");
    }



    @Transactional
    public void logoutByExpiredSession(@Valid LogoutRequest request) {
        Sesiones sesion = sesionRepository.findBySesionIdAndEstado(request.getSesionId(), Constantes.ESTADO_ACTIVO)
                .orElseThrow(() -> new RuntimeException("Sesión no encontrada o ya cerrada"));
        sesion.setEstado(Constantes.ESTADO_INACTIVO);
        sesion.setFechaExpiracion(new Date());
        sesion.setFechaModificacion(new Date());
        sesion.setUsuarioModificacion(request.getUsuarioId());
        sesionRepository.save(sesion);

        //auditoria
        log.info("Registrando Auditoria...............................");
        Auditoria auditoria = new Auditoria();
        auditoria.setUsuarioId(request.getUsuarioId());
        auditoria.setSistemaId(request.getSistemaId());
        auditoria.setAccion(Constantes.AUDITORIA_ACCION_LOGOUT_USUARIO);
        auditoria.setDetalle(Constantes.AUDITORIA_DETALLE_LOGOUT_EXPIRED_USUARIO + " - CODIGO DE USUARIO: " + request.getCodigo());
        auditoria.setFecha(new java.util.Date());
        auditoria.setIp(request.getIp());
        auditoria.setUsuarioCreacion(request.getUsuarioId());
        auditoria.setFechaCreacion(new Date());
        auditoria.setEstado(Constantes.ESTADO_ACTIVO);
        auditoriaRepository.save(auditoria);

        log.info("Registro de logout exitosamente.............. ");
    }

    @Transactional
    public LoginResponse refreshToken(String token) {
        Sesiones sesion = sesionRepository.findByTokenAccesoAndEstado(token, "A")
                .orElseThrow(() -> new RuntimeException("Sesión no válida"));

        if (sesion.getFechaExpiracion().before(new Date())) {
            throw new RuntimeException("Token expirado. Inicie sesión nuevamente.");
        }

        Usuarios usuario = usuarioRepository.findById(sesion.getUsuarioId())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        String newToken = jwtService.generateToken(usuario);
        sesion.setTokenAcceso(newToken);
        sesion.setFechaInicio(new Date());
        sesion.setFechaExpiracion(java.sql.Timestamp.valueOf(LocalDateTime.now().plusHours(2)));

        sesionRepository.save(sesion);

        UsuarioDto usuarioDto = new UsuarioDto();
        usuarioDto.setCodigo(usuario.getCodigo());
        usuarioDto.setApellidos(usuario.getApellidos());
        usuarioDto.setNombres(usuario.getNombres());
        usuarioDto.setSistemaId(sesion.getSistemaId());

        return new LoginResponse(usuarioDto, newToken,"Token refrescado");

    }
    

}
