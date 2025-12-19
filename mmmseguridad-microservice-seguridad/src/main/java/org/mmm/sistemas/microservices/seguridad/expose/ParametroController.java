package org.mmm.sistemas.microservices.seguridad.expose;


import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mmm.sistemas.microservices.seguridad.services.ParametroService;
import org.mmm.sistemas.seguridad.model.dto.ParametroDto;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;


@RestController
@RequestMapping("/mmmsistemas/microservices/seguridad/v1/api/params")
@Slf4j
@RequiredArgsConstructor
public class ParametroController {

     private final ParametroService parametroService;

    @GetMapping("/list/bycode/{codigo}")
    public ResponseEntity<List<ParametroDto>> listarParametrosPorCodigo(@PathVariable String codigo) {
        log.info("Listando parámetros por código: {}", codigo);
        try {
            List<ParametroDto> parametros = parametroService.listarPorCodigo(codigo);
            return ResponseEntity.ok(parametros);
        } catch (Exception e) {
            log.error("Error al listar parámetros por código", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/list/byrange")
    public ResponseEntity<List<ParametroDto>> listarParametrosPorRango(@RequestParam("codigoIni") String codigoIni, @RequestParam("codigoFin") String codigoFin) {
        log.info("Listando parámetros por rango: {}", codigoIni + " - " + codigoFin);
        try {
            List<ParametroDto> parametros = parametroService.listarPorRango(codigoIni, codigoFin);
            return ResponseEntity.ok(parametros);
        } catch (Exception e) {
            log.error("Error al listar parámetros por código", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

}
