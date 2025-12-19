package org.mmm.sistemas.seguridad.model.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.Date;

@Entity(name = "Sesiones")
@Table(name="Sesiones", catalog="PE_MMM_APPS_SECURITY",  schema="dbo")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Sesiones extends AuditoriaBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "SesionId")
    private Integer sesionId;

    @Column(name = "UsuarioId")
    private Integer usuarioId;

    @Column(name = "SistemaId")
    private Integer sistemaId;

    @Column(name = "TokenAcceso", length = 256)
    private String tokenAcceso;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "FechaInicio")
    private Date fechaInicio;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "FechaExpiracion")
    private Date fechaExpiracion;

    @Column(name = "Ip", length = 45)
    private String ip;

    @Column(name = "Estado", length = 1, nullable = false)
    private String estado;
}