package org.mmm.sistemas.microservices.seguridad.security;

import java.util.List;

import org.mmm.sistemas.microservices.seguridad.exception.ResourceNotFoundException;
import org.mmm.sistemas.microservices.seguridad.repository.UsuarioRepository;
import org.mmm.sistemas.microservices.seguridad.repository.UsuarioSistemaRepository;
import org.mmm.sistemas.microservices.seguridad.utils.Constantes;
import org.mmm.sistemas.seguridad.model.entity.UsuarioSistema;
import org.mmm.sistemas.seguridad.model.entity.Usuarios;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UsuarioDetailsServiceImpl implements UserDetailsService {

    private final UsuarioRepository usuarioRepository;
    private final UsuarioSistemaRepository usuarioSistemaRepository;

    @Override
    public UserDetails loadUserByUsername(String paramUser) throws UsernameNotFoundException {
        String username = paramUser.split("_")[0];
        String idSistema = paramUser.split("_")[1];

        List<Usuarios> usuarios = usuarioRepository.findByCodigo(username);
        if(usuarios==null || usuarios.isEmpty()) {
            throw new UsernameNotFoundException("Usuario no encontrado: " + username);
        }
        
        Usuarios usuario = null;
        UsuarioSistema usuarioSistema = null;
        boolean existeUsuarioSistema = false;
        for(int i=0; i<usuarios.size(); i++) {
             usuario = usuarios.get(i);
            //si existe por codigo verifica si existe para el sisteme indicado
            usuarioSistema = usuarioSistemaRepository.findByUsuarioIdAndSistemaIdAndEstado(usuario.getUsuarioId(), Integer.parseInt(idSistema), Constantes.ESTADO_ACTIVO);
            if(usuarioSistema!=null) {
                existeUsuarioSistema = true;
                break;
            }                                
        }

        if (! existeUsuarioSistema ) { 
            throw new UsernameNotFoundException("Usuario no encontrado: " + username);
        }

        return new UsuarioDetails(usuario);
    }
}







