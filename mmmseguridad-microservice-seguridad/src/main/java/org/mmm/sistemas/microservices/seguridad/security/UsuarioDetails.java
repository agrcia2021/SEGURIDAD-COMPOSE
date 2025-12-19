package org.mmm.sistemas.microservices.seguridad.security;

import java.util.Collection;
import java.util.Collections;

import org.mmm.sistemas.seguridad.model.entity.Usuarios;
import org.springframework.security.core.GrantedAuthority;

import org.springframework.security.core.userdetails.UserDetails;

import lombok.AllArgsConstructor;

@AllArgsConstructor
public class UsuarioDetails implements UserDetails {

    private final Usuarios usuario;

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        // Aquí podrías retornar los roles si los tienes relacionados
        return Collections.emptyList();
        
        /* 
        Set<GrantedAuthority> authorities = new HashSet<>();

        if (usuario.getRoles() != null) {
            for (Rol rol : usuario.getRoles()) {
                authorities.add(new SimpleGrantedAuthority("ROLE_" + rol.getCodigo()));

                if (rol.getPermisos() != null) {
                    for (Permiso permiso : rol.getPermisos()) {
                        authorities.add(new SimpleGrantedAuthority(permiso.getCodigo()));
                    }
                }
            }
        }
        */
    }

    @Override
    public String getPassword() {
        return usuario.getContrasena1(); // o como se llame el campo real en tu entidad
    }

    @Override
    public String getUsername() {
        return usuario.getCodigo(); // o el campo que uses como identificador
    }

    @Override
    public boolean isAccountNonExpired() {
        return true; // puedes usar un campo como FechaExpiracion si deseas
    }

    @Override
    public boolean isAccountNonLocked() {
        return !"0".equals(usuario.getActivo()); // ejemplo: '1' como estado inactivo
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return "A".equalsIgnoreCase(usuario.getEstado());
    }

    public Usuarios getUsuario() {
        return usuario;
    }
}