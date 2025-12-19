package org.mmm.sistemas.microservices.seguridad.repository;

import org.mmm.sistemas.seguridad.model.entity.HistorialContraseñas;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HistorialContrasenaRepository  extends JpaRepository<HistorialContraseñas, Integer> {

}