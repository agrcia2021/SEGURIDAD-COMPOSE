
package org.mmm.sistemas.seguridad.model.dto;

import lombok.Data;

@Data
public class UsuarioRolDto {
    private Integer usuarioRolId;
    private Integer usuarioId;
    private Integer rolId;
    private String estado;
}
