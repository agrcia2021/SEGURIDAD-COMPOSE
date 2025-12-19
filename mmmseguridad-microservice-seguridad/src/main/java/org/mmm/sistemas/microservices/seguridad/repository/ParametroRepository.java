package org.mmm.sistemas.microservices.seguridad.repository;

import org.mmm.sistemas.seguridad.model.entity.Parametro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ParametroRepository extends  JpaRepository<Parametro, Integer> {
    List<Parametro> findByCodigoAndEstadoAndTipo(String codigo, String estado, String tipo);

    List<Parametro> findByCodigoBetweenAndEstadoAndTipo(String codigoIni, String codigoFin, String estado, String tipo);

}
