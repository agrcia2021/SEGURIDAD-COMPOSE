
package org.mmm.sistemas.seguridad.model.dto;

import lombok.Data;

import java.util.Date;

@Data
public class HistorialContrasenasDto {
    private Integer historialId;
    private Integer usuarioId;
    private String contrasena;
    private Date fechaCambio;
    private String estado;
}
