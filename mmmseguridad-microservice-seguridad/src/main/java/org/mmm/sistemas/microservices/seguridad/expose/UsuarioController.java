package org.mmm.sistemas.microservices.seguridad.expose;

import org.mmm.sistemas.microservices.seguridad.exception.ExistentUserException;
import org.mmm.sistemas.microservices.seguridad.repository.UsuarioSistemaProjection;
import org.mmm.sistemas.microservices.seguridad.services.UsuarioService;
import org.mmm.sistemas.seguridad.model.dto.UsuarioBusquedaDto;
import org.mmm.sistemas.seguridad.model.dto.UsuarioDto;
import org.mmm.sistemas.seguridad.model.entity.Usuarios;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.util.List;

@RestController
@RequestMapping("/mmmsistemas/microservices/seguridad/v1/api/user")
@Slf4j
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService usuarioService;
    

    @PostMapping("/register")
    public ResponseEntity<Usuarios> registrarUsuario(@RequestBody @Valid UsuarioDto request) {        
        Usuarios usuario = null;
        try {
            usuario = usuarioService.registrarUsuario(request);
        } catch (ExistentUserException e) {
            log.error("Error al registrar usuario", e);
            throw new ResponseStatusException(HttpStatus.CONFLICT, e.getMessage());
        }catch (Exception e) {
            log.error("Error al registrar usuario", e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, e.getMessage());
        }               
        return ResponseEntity.ok(usuario);
    }

    @PostMapping("/list/bySystem")
    public ResponseEntity<List<UsuarioSistemaProjection>> getUsuariosPorSistema(@RequestBody @Valid UsuarioBusquedaDto request)
    {
        List <UsuarioSistemaProjection> usuarioResult = null;
        try {
            usuarioResult = usuarioService.listarUsuariosPorSistema(request);
        }catch (Exception e) {
            log.error("Error al listar usuarios por sistema", e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, e.getMessage());
        }
        return ResponseEntity.ok(usuarioResult);
    }
    

    @PostMapping("/get")
    public ResponseEntity<Usuarios> getUsuario(@RequestBody @Valid UsuarioDto request) {
        try {
            Usuarios usuario = usuarioService.buscarUsuarioPorIdYSistema(request);
            if (usuario == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
            }
            return ResponseEntity.ok(usuario);
        } catch (Exception e) {
            log.error("Error al buscar usuario", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/update")
    public ResponseEntity<Usuarios> updateUsuario(@RequestBody @Valid UsuarioDto request) {
        try {
            Usuarios usuarioActualizado = usuarioService.updateUsuario(request);
            if (usuarioActualizado == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
            }
            return ResponseEntity.ok(usuarioActualizado);
        } catch (Exception e) {
            log.error("Error al actualizar usuario", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }


    @PostMapping("/delete")
    public ResponseEntity<Usuarios> deleteUsuario(@RequestBody @Valid UsuarioDto request) {
        try {
            Usuarios deletedUser = usuarioService.deleteUsuario(request);
            if (deletedUser == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
            }
            return ResponseEntity.ok(deletedUser);
        } catch (Exception e) {
            log.error("Error al eliminar usuario:", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/count/byTipoCliente")
    public ResponseEntity<Integer> contarUsuariosPorTipoClientePersona(@RequestBody UsuarioDto usuarioDto) {
        try {
            int idUsuario = usuarioService.contarUsuariosPorTipoClientePersona(
                    usuarioDto.getSistemaId(),
                    usuarioDto.getZonaId(),
                    usuarioDto.getCongregacionId(),
                    usuarioDto.getPersonaId()
            );
            return ResponseEntity.ok(idUsuario);
        } catch (Exception e) {
            log.error("Error al Contar usuario por TipoCliente:", e);
            return ResponseEntity.ok(0);
        }

    }

    
}
