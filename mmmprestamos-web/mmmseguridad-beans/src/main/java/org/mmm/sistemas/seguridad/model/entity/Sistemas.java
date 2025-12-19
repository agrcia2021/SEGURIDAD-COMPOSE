package org.mmm.sistemas.seguridad.model.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity(name = "Sistemas")
@Table(name="Sistemas", catalog="PE_MMM_APPS_SECURITY",  schema="dbo")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Sistemas extends AuditoriaBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "SistemaId")
    private Integer sistemaId;

    @Column(name = "NombreSistema", length = 40, nullable = false)
    private String nombreSistema;

    @Column(name = "Descripcion", length = 200)
    private String descripcion;

    @Column(name = "Url", length = 200)
    private String url;

    @Column(name = "NumMaxUsuariosAprox")
    private Integer numMaxUsuariosAprox;

    @Column(name = "Estado", length = 1, nullable = false)
    private String estado;
}