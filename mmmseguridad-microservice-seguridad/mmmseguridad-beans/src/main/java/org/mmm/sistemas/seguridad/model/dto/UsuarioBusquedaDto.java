package org.mmm.sistemas.seguridad.model.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class UsuarioBusquedaDto implements java.io.Serializable {

    private Integer usuarioId;
    private Integer parametroIdTipoUsuario;
    private Integer parametroIdTipoCliente;
    private String codigo;
    private Integer sistemaId;
    private String ip;

    public UsuarioBusquedaDto() {
        
    }
    
}
