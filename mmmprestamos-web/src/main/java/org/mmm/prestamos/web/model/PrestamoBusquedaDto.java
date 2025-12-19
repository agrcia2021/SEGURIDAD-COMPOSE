package org.mmm.prestamos.web.model;

import lombok.Data;

import java.io.Serializable;

@Data
public class PrestamoBusquedaDto implements Serializable {

    private Integer zonaId;
    private Integer congregacionId;
    private Integer usuarioCreacion;


    public PrestamoBusquedaDto() {
    }

}
