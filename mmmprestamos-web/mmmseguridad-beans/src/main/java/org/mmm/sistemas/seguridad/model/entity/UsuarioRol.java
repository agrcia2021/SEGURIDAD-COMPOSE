package org.mmm.sistemas.seguridad.model.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;


@Entity(name = "UsuarioRol")
@Table(name="UsuarioRol", catalog="PE_MMM_APPS_SECURITY",  schema="dbo")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class UsuarioRol extends AuditoriaBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "UsuarioRolId")
    private Integer usuarioRolId;

    @Column(name = "UsuarioId")
    private Integer usuarioId;

    @Column(name = "RolId")
    private Integer rolId;

    @Column(name = "Estado", length = 1, nullable = false)
    private String estado;
}