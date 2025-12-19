package org.mmm.sistemas.microservices.seguridad.repository;

import org.mmm.sistemas.seguridad.model.entity.IntentosAcceso;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IntentoAccesoRepository extends JpaRepository<IntentosAcceso, Integer> {
    
}
