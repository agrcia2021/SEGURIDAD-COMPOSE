package org.mmm.sistemas.microservices.seguridad.repository;

import org.mmm.sistemas.seguridad.model.entity.Auditoria;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditoriaRepository  extends JpaRepository<Auditoria, Integer> {

}