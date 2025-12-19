package org.mmm.sistemas.microservices.seguridad.repository;

import org.mmm.sistemas.seguridad.model.entity.UsuarioSistema;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UsuarioSistemaRepository extends JpaRepository<UsuarioSistema, Integer> {
    
    boolean existsByUsuarioIdAndSistemaIdAndActivo(Integer usuarioId, Integer sistemaId, String activo);

    UsuarioSistema findByUsuarioIdAndSistemaIdAndEstado(Integer usuarioId, Integer sistemaId, String estadoActivo);

    boolean existsByUsuarioIdAndSistemaIdAndActivoAndEstado(Integer usuarioId, Integer sistemaId, String usuarioActivo,
            String estadoActivo);
    
}