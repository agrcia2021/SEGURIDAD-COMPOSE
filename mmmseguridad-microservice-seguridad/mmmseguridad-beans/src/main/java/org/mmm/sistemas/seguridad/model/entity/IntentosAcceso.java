package org.mmm.sistemas.seguridad.model.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.Date;


@Entity(name = "IntentosAcceso")
@Table(name="IntentosAcceso", catalog="PE_MMM_APPS_SECURITY",  schema="dbo")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class IntentosAcceso extends AuditoriaBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "IntentoId")
    private Integer intentoId;

    @Column(name = "UsuarioId")
    private Integer usuarioId;

    @Column(name = "CodigoUsuario", length = 40, nullable = false)
    private String codigoUsuario;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "FechaIntento")
    private Date fechaIntento;

    @Column(name = "Exitoso")
    private Boolean exitoso;

    @Column(name = "Ip", length = 45)
    private String ip;

    @Column(name = "Estado", length = 1, nullable = false)
    private String estado;
}