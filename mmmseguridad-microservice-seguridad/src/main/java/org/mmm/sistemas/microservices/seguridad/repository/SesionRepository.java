package org.mmm.sistemas.microservices.seguridad.repository;


import java.util.Optional;

import org.mmm.sistemas.seguridad.model.entity.Sesiones;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SesionRepository extends JpaRepository<Sesiones, Integer> {

    Optional<Sesiones> findByTokenAccesoAndEstado(String token, String estado);

    Optional<Sesiones> findBySesionIdAndEstado(Integer id, String estado);

}