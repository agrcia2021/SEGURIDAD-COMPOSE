package org.mmm.sistemas.microservices.seguridad.repository;

import java.util.List;

import org.mmm.sistemas.seguridad.model.entity.UsuarioRolPermiso;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UsuarioRolPermisoRepository  extends JpaRepository<UsuarioRolPermiso, Integer> {

    List<UsuarioRolPermiso> findByUsuarioId(Integer usuarioId);

}