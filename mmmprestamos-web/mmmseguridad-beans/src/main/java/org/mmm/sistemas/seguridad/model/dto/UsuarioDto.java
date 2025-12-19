package org.mmm.sistemas.seguridad.model.dto;

import lombok.Data;

import java.util.Date;
import java.util.List;

import org.mmm.sistemas.seguridad.model.entity.Permisos;
import org.mmm.sistemas.seguridad.model.entity.Roles;
import org.mmm.sistemas.seguridad.model.entity.UsuarioRolPermiso;
import org.mmm.sistemas.seguridad.model.entity.UsuarioRol;

@Data
public class UsuarioDto implements java.io.Serializable {
    
    private Integer usuarioId;
    private Integer parametroIdTipoUsuario;
    private Integer parametroIdTipoCliente;
    private String nombres;
    private String apellidos;
    private Integer zonaId;
    private Integer congregacionId;
    private Integer personaId;
    private String codigo;
    private Integer numIntentosFallidos;
    private Integer numReestablecerContraseña;
    private String contrasena1;
    private String contrasena2;
    private String contrasena3;
    private String activo;
    private String comentarios;
    private Date fechaUltimoAcceso;
    private Date fechaBloqueo;
    private String estado;
    private Integer usuarioCreacion;
    private Integer usuarioModificacion;
    private Integer usuarioEliminacion;    
    private String ip;
    private Integer sistemaId;
    private Integer rolId;
    private Integer permisoId;
    private Integer recursoId;
    private Integer sesionId;    
    private List<Roles> listRoles;
    private List<Permisos> listPermisos;
    private List<UsuarioRolPermiso> listUsuarioRolPermiso;
    private List<UsuarioRol> listUsuarioRol;
    private String recaptchaToken;

    public boolean esAdministrador() {
        if (listUsuarioRol != null && !listUsuarioRol.isEmpty()) {
            for (UsuarioRol rol : listUsuarioRol) {
                if (rol.getRolId() != null && rol.getRolId() == 1) { // Assuming 1 is the ID for the 'Administrador' role
                    return true;
                }
            }
        }
        return false;
    }
}
