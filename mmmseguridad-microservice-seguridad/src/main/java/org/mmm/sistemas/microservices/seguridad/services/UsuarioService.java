package org.mmm.sistemas.microservices.seguridad.services;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;


import org.mmm.sistemas.microservices.seguridad.exception.ExistentUserException;
import org.mmm.sistemas.microservices.seguridad.factory.AuditoriaFactory;
import org.mmm.sistemas.microservices.seguridad.repository.*;
import org.mmm.sistemas.microservices.seguridad.utils.Constantes;
import org.mmm.sistemas.seguridad.model.dto.UsuarioBusquedaDto;
import org.mmm.sistemas.seguridad.model.dto.UsuarioDto;
import org.mmm.sistemas.seguridad.model.entity.Auditoria;
import org.mmm.sistemas.seguridad.model.entity.UsuarioRol;
import org.mmm.sistemas.seguridad.model.entity.UsuarioRolPermiso;
import org.mmm.sistemas.seguridad.model.entity.UsuarioSistema;
import org.mmm.sistemas.seguridad.model.entity.Usuarios;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final UsuarioRolRepository usuarioRolRepository;
    private final UsuarioRolPermisoRepository usuarioRolPermisoRepository;
    private final AuditoriaRepository auditoriaRepository;
    private final UsuarioSistemaRepository usuarioSistemaRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public Usuarios registrarUsuario(UsuarioDto request) throws ExistentUserException{
        
            log.info("Registrando usuario...............................");
        
            List<Usuarios> optUsuarioExistente = usuarioRepository.findByCodigo(request.getCodigo());
            if (optUsuarioExistente != null && !optUsuarioExistente.isEmpty()) {

                for(int i=0; i<optUsuarioExistente.size(); i++) {
                    Usuarios usuarioExistente = optUsuarioExistente.get(i);
                    boolean exsteUsuario = usuarioSistemaRepository.existsByUsuarioIdAndSistemaIdAndActivoAndEstado(usuarioExistente.getUsuarioId(), request.getSistemaId(), Constantes.USUARIO_ACTIVO, Constantes.ESTADO_ACTIVO);
                    if(exsteUsuario) {
                        throw new ExistentUserException("El Usuario ya se encuentra registrado");
                    }                
                }

                                
            }
            Usuarios usuario = getDataUsuario(request);                                          
            Usuarios resultSave = usuarioRepository.save(usuario);

            Usuarios newUser = new Usuarios();
            newUser.setCodigo(resultSave.getCodigo());            
            newUser.setNombres(resultSave.getNombres());
            newUser.setApellidos(resultSave.getApellidos());

            //insert en tabla UsuarioRol 
            if(request.getListRoles()!=null && !request.getListRoles().isEmpty()) {
                log.info("Registrando UsuarioRol.............. ");
                UsuarioRol usuarioRol = null;
                for(int i=0; i<request.getListRoles().size(); i++) {
                    usuarioRol = new UsuarioRol();
                    usuarioRol.setUsuarioId(resultSave.getUsuarioId());            
                    usuarioRol.setRolId(request.getListRoles().get(i).getRolId());
                    usuarioRol.setFechaCreacion(new java.util.Date());
                    usuarioRol.setUsuarioCreacion(resultSave.getUsuarioCreacion());
                    usuarioRol.setEstado(Constantes.ESTADO_ACTIVO);
                    usuarioRolRepository.save(usuarioRol);
                }
            }
            
            //insert en tabla UsuarioRolPermiso 
            if(request.getListUsuarioRolPermiso()!=null && !request.getListUsuarioRolPermiso().isEmpty()) {
                log.info("Registrando UsuarioRolPermiso.............. ");
                UsuarioRolPermiso usuarioRolPermiso = null;
                for(int i=0; i<request.getListUsuarioRolPermiso().size(); i++) {
                    usuarioRolPermiso = new UsuarioRolPermiso();
                    usuarioRolPermiso.setUsuarioId(resultSave.getUsuarioId());
                    usuarioRolPermiso.setRolId(request.getListUsuarioRolPermiso().get(i).getRolId());
                    usuarioRolPermiso.setPermisoId(request.getListUsuarioRolPermiso().get(i).getPermisoId());
                    usuarioRolPermiso.setRecursoId(request.getListUsuarioRolPermiso().get(i).getRecursoId());
                    usuarioRolPermiso.setFechaCreacion(new java.util.Date());
                    usuarioRolPermiso.setUsuarioCreacion(resultSave.getUsuarioCreacion());
                    usuarioRolPermiso.setEstado(Constantes.ESTADO_ACTIVO);
                    usuarioRolPermisoRepository.save(usuarioRolPermiso);
                }
            }
            
            //insert en tabla usuarioSistema
            log.info("Registrando UsuarioSistema.............. ");
            UsuarioSistema usuarioSistema = new UsuarioSistema();
            usuarioSistema.setUsuarioId(resultSave.getUsuarioId());
            usuarioSistema.setSistemaId(request.getSistemaId());
            usuarioSistema.setFechaCreacion(new Date());
            usuarioSistema.setUsuarioCreacion(resultSave.getUsuarioCreacion());
            usuarioSistema.setEstado(Constantes.ESTADO_ACTIVO);
            usuarioSistema.setActivo(Constantes.USUARIO_ACTIVO);
            usuarioSistemaRepository.save(usuarioSistema);
                                            
            //insert en tabla Auditoria
            //crear triggers de registro en tabla auditoria en los insert, update y delete de las tablas
            // de seguridad y ytambien en los sistemas
            log.info("Registrando Auditoria...............................");
            Auditoria auditoria = AuditoriaFactory.crearAuditoria(
                    Constantes.AUDITORIA_ACCION_REGISTRO_USUARIO,
                    Constantes.AUDITORIA_DETALLE_REGISTRO_USUARIO +  " - ID DE SISTEMA:" + request.getSistemaId() + " - CODIGO DE USUARIO: " + usuario.getCodigo(),
                    request,  request.getUsuarioCreacion()
            );

            auditoriaRepository.save(auditoria);    
  
            log.info("Registro de Usuario exitosamente.............. ");
            return newUser;                
    }

    @Transactional
    public Usuarios updateUsuario(UsuarioDto request) {
        log.info("Actualizando usuario...............................");
        UsuarioSistema usuarioSistema = usuarioSistemaRepository.findByUsuarioIdAndSistemaIdAndEstado(request.getUsuarioId(), request.getSistemaId(), Constantes.ESTADO_ACTIVO);
        if (usuarioSistema == null) {
            return null;
        }
        Usuarios usuario = usuarioRepository.findByUsuarioId(usuarioSistema.getUsuarioId())
                .orElse(null);
        if (usuario == null) {
            return null;
        }
        String contrasenaEncriptada = null;
        // Actualiza los campos necesarios
        usuario.setParametroIdTipoUsuario(request.getParametroIdTipoUsuario());
        if (request.getParametroIdTipoCliente() != null)usuario.setParametroIdTipoCliente(request.getParametroIdTipoCliente());
        usuario.setCodigo(request.getCodigo());
        if (request.getNombres() != null)usuario.setNombres(request.getNombres());
        if (request.getApellidos() != null)usuario.setApellidos(request.getApellidos());
        usuario.setComentarios(request.getComentarios());
        if (request.getZonaId() != null)usuario.setZonaId(request.getZonaId());
        if (request.getCongregacionId() != null)usuario.setCongregacionId(request.getCongregacionId());
        if (request.getPersonaId() != null)usuario.setPersonaId(request.getPersonaId());
        if (request.getActivo() != null)usuario.setActivo(request.getActivo());
        Integer numReestablecerContrasena = usuario.getNumReestablecerContrasena();
        if(numReestablecerContrasena ==0){ //poner un check en el form para modificar contraseña
            if( request.getContrasena1()!=null ) {
                contrasenaEncriptada = passwordEncoder.encode(request.getContrasena1());
                usuario.setContrasena1(contrasenaEncriptada);
            }
        }else if(numReestablecerContrasena ==1){
            if( request.getContrasena2()!=null ) {
                contrasenaEncriptada = passwordEncoder.encode(request.getContrasena2());
                usuario.setContrasena2(contrasenaEncriptada);
            }
        }else if(numReestablecerContrasena ==2){
            if( request.getContrasena3()!=null ) {
                contrasenaEncriptada = passwordEncoder.encode(request.getContrasena3());
                usuario.setContrasena3(contrasenaEncriptada);
            }
        }

        log.info("Registrando Auditoria...............................");
        Auditoria auditoria = AuditoriaFactory.crearAuditoria(
                Constantes.AUDITORIA_ACCION_ACTUALIZACION_USUARIO,
                Constantes.AUDITORIA_DETALLE_ACTUALIZACION_USUARIO + " - ID DE USUARIO: " + request.getUsuarioId() + " - ID DE SISTEMA:" + request.getSistemaId() + " - CODIGO DE USUARIO: " + usuario.getCodigo(),
               request,  request.getUsuarioModificacion()
        );
        auditoriaRepository.save(auditoria);

        Usuarios result = usuarioRepository.save(usuario);
        log.info("Update de datos de Usuario exitosamente.............. ");
        return result;
    }

    private Usuarios getDataUsuario(UsuarioDto request) {
        Usuarios usuario = new Usuarios();
        usuario.setParametroIdTipoUsuario(request.getParametroIdTipoUsuario());
        usuario.setParametroIdTipoCliente(request.getParametroIdTipoCliente());
        usuario.setNombres(request.getNombres());
        usuario.setApellidos(request.getApellidos());        
        usuario.setZonaId(request.getZonaId());
        usuario.setCongregacionId(request.getCongregacionId());
        usuario.setPersonaId(request.getPersonaId());
        usuario.setCodigo(request.getCodigo());
        usuario.setNumReestablecerContrasena(0);
        usuario.setComentarios(request.getComentarios());
        usuario.setNumIntentosFallidos(0);
        String contrasenaEncriptada = passwordEncoder.encode(request.getContrasena1());
        usuario.setContrasena1(contrasenaEncriptada);
        usuario.setActivo(Constantes.USUARIO_ACTIVO);
        usuario.setEstado(Constantes.ESTADO_ACTIVO);
        usuario.setUsuarioCreacion(request.getUsuarioCreacion());
        usuario.setFechaCreacion(new java.util.Date());        
        return usuario;
    }

    @Transactional
    public List<UsuarioSistemaProjection> listarUsuariosPorSistema(UsuarioBusquedaDto request) {
        log.info("Registrando Auditoria...............................");

        Auditoria auditoria = new Auditoria();
        auditoria.setUsuarioId(request.getUsuarioId());
        auditoria.setSistemaId(request.getSistemaId());
        auditoria.setAccion(Constantes.AUDITORIA_ACCION_BUSQUEDA_USUARIOS);
        auditoria.setDetalle(Constantes.AUDITORIA_DETALLE_BUSQUEDA_USUARIOS +  " - ID DE SISTEMA:" + request.getSistemaId() + " - ID DE PARAMETRO TIPO USUARIO: " + request.getParametroIdTipoUsuario()==null?"": request.getParametroIdTipoUsuario()  +
                " - ID DE PARAMETRO TIPO CLIENTE: " +  request.getParametroIdTipoCliente()==null?"": request.getParametroIdTipoCliente() + " - CODIGO DE USUARIO: " + request.getCodigo()==null?"": request.getCodigo());
        auditoria.setFecha(new java.util.Date());
        auditoria.setIp(request.getIp());
        auditoria.setUsuarioCreacion(request.getUsuarioId());
        auditoria.setFechaCreacion(new Date());
        auditoria.setEstado(Constantes.ESTADO_ACTIVO);
        auditoriaRepository.save(auditoria);
        log.info("Obtenienfo lista de usuarios por sistema...............................");
       return usuarioRepository.listarUsuariosSistema(request.getSistemaId(), request.getParametroIdTipoUsuario(),
                                                      request.getParametroIdTipoCliente(),  request.getCodigo() );
    }

    @Transactional
    public Usuarios buscarUsuarioPorIdYSistema(UsuarioDto request) {
        UsuarioSistema usuarioSistema = usuarioSistemaRepository.findByUsuarioIdAndSistemaIdAndEstado(request.getUsuarioId(), request.getSistemaId(), Constantes.ESTADO_ACTIVO);
        if (usuarioSistema == null) {
            return null;
        }

        Usuarios usuario = usuarioRepository.findByUsuarioId(usuarioSistema.getUsuarioId())
                .orElse(null);
        if (usuario == null) {
            return null;
        }

        log.info("Registrando Auditoria...............................");
        Auditoria auditoria = new Auditoria();
        auditoria.setUsuarioId(request.getUsuarioCreacion());
        auditoria.setSistemaId(request.getSistemaId());
        auditoria.setAccion(Constantes.AUDITORIA_ACCION_CONSULTA_USUARIO);
        auditoria.setDetalle(Constantes.AUDITORIA_DETALLE_CONSULTA_USUARIO + " - ID DE USUARIO: " + request.getUsuarioId() + " - ID DE SISTEMA:" + request.getSistemaId() );
        auditoria.setFecha(new java.util.Date());
        auditoria.setIp(request.getIp());
        auditoria.setUsuarioCreacion(request.getUsuarioCreacion());
        auditoria.setFechaCreacion(new Date());
        auditoria.setEstado(Constantes.ESTADO_ACTIVO);
        auditoriaRepository.save(auditoria);
        return usuario;
    }

    @Transactional
    public Usuarios deleteUsuario(UsuarioDto request) {
        log.info("Eliminando usuario...............................");
        Usuarios usuario = usuarioRepository.findByUsuarioId(request.getUsuarioId())
                .orElse(null);
        if (usuario == null) {
            return null;
        }
        UsuarioSistema us = usuarioSistemaRepository.findByUsuarioIdAndSistemaIdAndEstado(request.getUsuarioId(), request.getSistemaId(), Constantes.ESTADO_ACTIVO);
        if (us == null) {
            return null;
        }
        // Actualiza los campos necesarios
        usuario.setEstado(Constantes.ESTADO_INACTIVO);
        usuario.setFechaModificacion(new Date());
        usuario.setUsuarioEliminacion(request.getUsuarioEliminacion());

        log.info("Registrando Auditoria...............................");
        Auditoria auditoria = AuditoriaFactory.crearAuditoria(
                Constantes.AUDITORIA_ACCION_ELIMINACION_USUARIO,
                Constantes.AUDITORIA_DETALLE_ELIMINACION_USUARIO + " - ID DE USUARIO: " + request.getUsuarioId() + " - ID DE SISTEMA:" + request.getSistemaId() + " - CODIGO DE USUARIO: " + usuario.getCodigo(),
                request,  request.getUsuarioEliminacion()  );

        // Elimina el usuario
        us.setEstado(Constantes.ESTADO_INACTIVO);
        us.setUsuarioEliminacion(request.getUsuarioEliminacion());
        us.setFechaEliminacion(new Date());

        auditoriaRepository.save(auditoria);
        usuarioSistemaRepository.save(us);
        Usuarios result = usuarioRepository.save(usuario);
        log.info("Eliminacion de Usuario exitosamente.............. ");
        return result;

    }


    public int contarUsuariosPorTipoClientePersona(Integer sistemaId, Integer zonaId, Integer congregacionId, Integer personaId) {
        log.info("Contando usuarios por tipo cliente persona...............................");
        Integer res = usuarioRepository.contarUsuariosPorTipoClientePersona(sistemaId, zonaId, congregacionId, personaId);
        if (res  == null ) {
            return 0;
        }else {
            return res;
        }
    }
}
