package org.mmm.sistemas.seguridad.model.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@Getter
@Setter
@NoArgsConstructor
public class ParametroDto implements java.io.Serializable {

    private Integer parametroId;

    private String descripcion;

    private String codigo;

}
