package org.mmm.sistemas.seguridad.model.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Entity(name = "Roles")
@Table(name="Roles", catalog="PE_MMM_APPS_SECURITY",  schema="dbo")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Roles extends AuditoriaBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "RolId")
    private Integer rolId;

    @Column(name = "NombreRol", length = 30, nullable = false)
    private String nombreRol;

    @Column(name = "Descripcion", length = 255)
    private String descripcion;

    @Column(name = "Estado", length = 1, nullable = false)
    private String estado;
}