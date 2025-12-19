package org.mmm.sistemas.seguridad.model.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.Date;

@Entity(name = "Auditoria")
@Table(name="Auditoria", catalog="PE_MMM_APPS_SECURITY",  schema="dbo")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Auditoria extends AuditoriaBase  {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "AuditoriaId")
    private Integer auditoriaId;

    @Column(name = "UsuarioId")
    private Integer usuarioId;

    @Column(name = "SistemaId")
    private Integer sistemaId;

    @Column(name = "Accion", length = 100)
    private String accion;

    @Column(name = "Detalle", length = 200)
    private String detalle;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "Fecha")
    private Date fecha;

    @Column(name = "Ip", length = 45)
    private String ip;

    @Column(name = "Estado", length = 1, nullable = false)
    private String estado;
}