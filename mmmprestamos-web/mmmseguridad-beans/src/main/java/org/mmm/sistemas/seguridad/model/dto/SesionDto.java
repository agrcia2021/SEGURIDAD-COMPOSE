
package org.mmm.sistemas.seguridad.model.dto;

import lombok.Data;

import java.util.Date;

@Data
public class SesionDto {
    private Integer sesionId;
    private Integer usuarioId;
    private Integer sistemaId;
    private String tokenAcceso;
    private Date fechaInicio;
    private Date fechaExpiracion;
    private String ip;
    private String estado;
}
