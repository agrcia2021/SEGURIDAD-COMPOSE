package org.mmm.sistemas.seguridad.model.entity;

import jakarta.persistence.*;
import lombok.*;


@Entity(name = "Recursos")
@Table(name="Recursos", catalog="PE_MMM_APPS_SECURITY",  schema="dbo")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Recursos extends AuditoriaBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "RecursoId")
    private Integer recursoId;

    @Column(name = "SistemaId")
    private Integer sistemaId;

    @Column(name = "NombreRecurso", length = 40)
    private String nombreRecurso;

    @Column(name = "ParametoIdTipoRecurso")
    private Integer parametoIdTipoRecurso;

    @Column(name = "Descripcion", length = 120)
    private String descripcion;

    @Column(name = "Estado", length = 1, nullable = false)
    private String estado;
}