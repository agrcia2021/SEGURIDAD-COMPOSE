
package org.mmm.sistemas.seguridad.model.dto;

import lombok.Data;

@Data
public class PermisoDto {
    private Integer permisoId;
    private String nombrePermiso;
    private String descripcion;
    private String estado;
}
