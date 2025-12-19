package org.mmm.sistemas.seguridad.model.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import com.fasterxml.jackson.annotation.JsonProperty;

@Data
@AllArgsConstructor
public class LoginResponse implements java.io.Serializable {

    @JsonProperty("usuario")
    private UsuarioDto usuario;

    @JsonProperty("token")
    private String token;

    @JsonProperty("mensaje")
    private String mensaje;

    public LoginResponse() {
    }

    public LoginResponse(String mensaje) {     
        this.mensaje = mensaje;
    }   
}
