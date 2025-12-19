package org.mmm.prestamos.web.model;


import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

import java.io.Serializable;

@Getter
@Setter
public class PrestamoAdjuntoDto implements Serializable {

    @JsonProperty("PrestamoAdjuntosId")
    private Integer prestamoAdjuntosId;

    @JsonProperty("UsuarioEliminacion")
    private Integer usuarioEliminacion;

}
