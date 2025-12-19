package org.mmm.sistemas.seguridad.model.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Entity(name = "Permisos")
@Table(name="Permisos", catalog="PE_MMM_APPS_SECURITY",  schema="dbo")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Permisos extends AuditoriaBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "PermisoId")
    private Integer permisoId;

    @Column(name = "NombrePermiso", length = 30)
    private String nombrePermiso;

    @Column(name = "Descripcion", length = 255)
    private String descripcion;

    @Column(name = "Estado", length = 1, nullable = false)
    private String estado;
}