package org.mmm.sistemas.seguridad.model.dto;

import lombok.*;
import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UsuarioRolPermisoDto {

    private Integer usuarioRolPermisoId;

    private Integer usuarioId;

    private Integer rolId;

    private Integer permisoId;

    private Integer recursoId;

    private Integer usuarioCreacion;

    private Date fechaCreacion;

    private Integer usuarioModificacion;

    private Date fechaModificacion;

    private String estado;
}
