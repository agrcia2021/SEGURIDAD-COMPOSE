package org.mmm.sistemas.microservices.seguridad.services;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mmm.sistemas.microservices.seguridad.repository.ParametroRepository;
import org.mmm.sistemas.microservices.seguridad.utils.Constantes;
import org.mmm.sistemas.seguridad.model.dto.ParametroDto;
import org.mmm.sistemas.seguridad.model.entity.Parametro;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ParametroService {

    private final ParametroRepository parametroRepository;

    public List<ParametroDto> listarPorCodigo(String codigo) {
        if (codigo == null || codigo.isEmpty()) {
            throw new IllegalArgumentException("El código no puede ser nulo o vacío");
        }

        List<Parametro> parametros = parametroRepository.findByCodigoAndEstadoAndTipo(codigo, Constantes.ESTADO_ACTIVO, Constantes.PARAM_TIPO_DETALLE);

        return parametros.stream()
                .map(parametro -> new ParametroDto(
                        parametro.getParametroId(),
                        parametro.getDescripcion(),
                        parametro.getCodigo()
                ))
                .collect(Collectors.toList());
    }

    public List<ParametroDto> listarPorRango(String codigoIni, String codigoFin) {

        List<Parametro> parametros = parametroRepository.findByCodigoBetweenAndEstadoAndTipo(codigoIni, codigoFin, Constantes.ESTADO_ACTIVO, Constantes.PARAM_TIPO_DETALLE);

        return parametros.stream()
                .map(parametro -> new ParametroDto(
                        parametro.getParametroId(),
                        parametro.getDescripcion(),
                        parametro.getCodigo()
                ))
                .collect(Collectors.toList());
    }
}
