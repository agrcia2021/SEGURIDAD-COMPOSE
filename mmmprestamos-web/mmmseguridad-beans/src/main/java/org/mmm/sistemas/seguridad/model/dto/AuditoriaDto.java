
package org.mmm.sistemas.seguridad.model.dto;

import lombok.Data;

import java.util.Date;

@Data
public class AuditoriaDto {
    private Integer auditoriaId;
    private Integer usuarioId;
    private Integer sistemaId;
    private String accion;
    private String detalle;
    private Date fecha;
    private String ip;
    private String estado;
}
