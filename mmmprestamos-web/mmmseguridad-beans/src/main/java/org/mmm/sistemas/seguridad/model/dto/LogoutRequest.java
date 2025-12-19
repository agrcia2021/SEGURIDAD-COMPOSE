package org.mmm.sistemas.seguridad.model.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LogoutRequest implements java.io.Serializable {

    private String ip;
    private Integer sistemaId;
    private Integer sesionId;
    private Integer usuarioId;
    private String codigo;

    public LogoutRequest() {
    }
            
}    