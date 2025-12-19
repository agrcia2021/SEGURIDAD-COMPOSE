
package org.mmm.sistemas.seguridad.model.dto;

import lombok.Data;

@Data
public class SistemaDto {
    private Integer sistemaId;
    private String nombreSistema;
    private String descripcion;
    private String url;
    private Integer numMaxUsuariosAprox;
    private String estado;
}
