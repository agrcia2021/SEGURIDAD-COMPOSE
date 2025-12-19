package org.mmm.sistemas.seguridad.model.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;


@Entity(name = "RolPermisoRecurso")
@Table(name="RolPermisoRecurso", catalog="PE_MMM_APPS_SECURITY",  schema="dbo")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class RolPermisoRecurso extends AuditoriaBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "RolPermisoRecursoId")
    private Integer rolPermisoRecursoId;

    @Column(name = "RolId")
    private Integer rolId;

    @Column(name = "PermisoId")
    private Integer permisoId;

    @Column(name = "RecursoId")
    private Integer recursoId;

    @Column(name = "Estado", length = 1, nullable = false)
    private String estado;
}