
package org.mmm.sistemas.seguridad.model.dto;

import lombok.Data;

import java.util.Date;

@Data
public class IntentoAccesoDto {
    private Integer intentoId;
    private Integer usuarioId;
    private String codigoUsuario;
    private Date fechaIntento;
    private Boolean exitoso;
    private String ip;
    private String estado;
}
