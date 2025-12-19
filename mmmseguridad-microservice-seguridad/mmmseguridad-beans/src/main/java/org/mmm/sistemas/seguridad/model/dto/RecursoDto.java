
package org.mmm.sistemas.seguridad.model.dto;

import lombok.Data;

@Data
public class RecursoDto {
    private Integer recursoId;
    private Integer sistemaId;
    private String nombreRecurso;
    private Integer parametoIdTipoRecurso;
    private String descripcion;
    private String estado;
}
