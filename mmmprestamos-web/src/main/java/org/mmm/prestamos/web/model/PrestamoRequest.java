package org.mmm.prestamos.web.model;

import lombok.Data;

import java.io.Serializable;

@Data
public class PrestamoRequest  implements Serializable {
    private Integer usuarioEliminacion;
}
