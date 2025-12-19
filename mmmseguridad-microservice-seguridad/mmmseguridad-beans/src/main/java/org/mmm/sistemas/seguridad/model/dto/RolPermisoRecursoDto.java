
package org.mmm.sistemas.seguridad.model.dto;

import lombok.Data;

@Data
public class RolPermisoRecursoDto {
    private Integer rolPermisoRecursoId;
    private Integer rolId;
    private Integer permisoId;
    private Integer recursoId;
    private String estado;
}
