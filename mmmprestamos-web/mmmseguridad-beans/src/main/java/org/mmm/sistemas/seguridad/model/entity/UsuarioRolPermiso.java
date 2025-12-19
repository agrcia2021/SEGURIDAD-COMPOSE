package org.mmm.sistemas.seguridad.model.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity(name = "UsuarioRolPermiso")
@Table(name="UsuarioRolPermiso", catalog="PE_MMM_APPS_SECURITY",  schema="dbo")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UsuarioRolPermiso extends AuditoriaBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer usuarioRolPermisoId;

    @Column(name = "UsuarioId")
    private Integer usuarioId;

    @Column(name = "RolId")
    private Integer rolId;

    @Column(name = "PermisoId")
    private Integer permisoId;

    @Column(name = "RecursoId")
    private Integer recursoId;

    @Column(length = 1, nullable = false)
    private String estado;
    
}