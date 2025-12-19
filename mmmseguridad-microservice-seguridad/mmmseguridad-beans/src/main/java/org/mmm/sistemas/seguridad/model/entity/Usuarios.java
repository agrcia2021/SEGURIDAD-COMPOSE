package org.mmm.sistemas.seguridad.model.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.Date;

@Entity(name = "Usuarios")
@Table(name="Usuarios", catalog="PE_MMM_APPS_SECURITY",  schema="dbo")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Usuarios extends AuditoriaBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "UsuarioId")
    private Integer usuarioId;

    @Column(name = "ParametroIdTipoUsuario")
    private Integer parametroIdTipoUsuario;

    @Column(name = "ParametroIdTipoCliente")
    private Integer parametroIdTipoCliente;

    @Column(name = "Nombres", length = 50)
    private String nombres;

    @Column(name = "Apellidos", length = 50)
    private String apellidos;

    @Column(name = "ZonaId")
    private Integer zonaId;

    @Column(name = "CongregacionId")
    private Integer congregacionId;

    @Column(name = "PersonaId")
    private Integer personaId;

    @Column(name = "Codigo", length = 30)
    private String codigo;

    @Column(name = "NumIntentosFallidos")
    private Integer numIntentosFallidos;

    @Column(name = "NumReestablecerContraseña")
    private Integer numReestablecerContrasena;

    @Column(name = "Contraseña_1", length = 256)
    private String contrasena1;

    @Column(name = "Contraseña_2", length = 256)
    private String contrasena2;

    @Column(name = "Contraseña_3", length = 256)
    private String contrasena3;

    @Column(name = "Activo", length = 1)
    private String activo;

    @Column(name = "Comentarios", length = 500)
    private String comentarios;

    @Column(name = "FechaUltimoAcceso")
    @Temporal(TemporalType.TIMESTAMP)
    private Date fechaUltimoAcceso;

    @Column(name = "FechaBloqueo")
    @Temporal(TemporalType.TIMESTAMP)
    private Date fechaBloqueo;

    @Column(name = "Estado", length = 1, nullable = false)
    private String estado;

    @Transient
    private String tipoUsuario;

    @Transient
    private String tipoCliente;
    
}