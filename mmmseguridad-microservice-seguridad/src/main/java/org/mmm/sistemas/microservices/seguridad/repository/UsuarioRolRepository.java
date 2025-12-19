package org.mmm.sistemas.microservices.seguridad.repository;

import java.util.List;

import org.mmm.sistemas.seguridad.model.entity.Roles;
import org.mmm.sistemas.seguridad.model.entity.UsuarioRol;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UsuarioRolRepository extends JpaRepository<UsuarioRol, Integer> {
    List<UsuarioRol> findByUsuarioIdAndEstado(Integer usuarioId, String estado);

}  
