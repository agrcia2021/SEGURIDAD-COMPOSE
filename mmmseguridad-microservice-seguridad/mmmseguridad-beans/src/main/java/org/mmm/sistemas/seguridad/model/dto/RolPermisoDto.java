
package org.mmm.sistemas.seguridad.model.dto;

import lombok.Data;

@Data
public class RolPermisoDto {
    private Integer rolPermisoId;
    private Integer rolId;
    private Integer permisoId;
    private String estado;
}
