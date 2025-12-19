package org.mmm.sistemas.seguridad.model.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest implements java.io.Serializable {

    @NotBlank
    private String codigo;

    @NotBlank
    private String password;

    private String ip;

    private Integer sistemaId;
}
