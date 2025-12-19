
package org.mmm.sistemas.seguridad.model.dto;

import lombok.Data;

@Data
public class RolDto {
    private Integer rolId;
    private String nombreRol;
    private String descripcion;
    private String estado;
}
