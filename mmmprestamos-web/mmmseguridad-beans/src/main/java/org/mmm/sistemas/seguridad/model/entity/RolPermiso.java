package org.mmm.sistemas.seguridad.model.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Entity(name = "RolPermiso")
@Table(name="RolPermiso", catalog="PE_MMM_APPS_SECURITY",  schema="dbo")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class RolPermiso extends AuditoriaBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "RolPermisoId")
    private Integer rolPermisoId;

    @Column(name = "RolId")
    private Integer rolId;
    
    @Column(name = "PermisoId")
    private Integer permisoId;

    @Column(name = "Estado", length = 1, nullable = false)
    private String estado;
}