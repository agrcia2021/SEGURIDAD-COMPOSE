package org.mmm.sistemas.seguridad.model.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.Date;

@Entity(name = "HistorialContraseñas")
@Table(name="HistorialContraseñas", catalog="PE_MMM_APPS_SECURITY",  schema="dbo")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class HistorialContraseñas extends AuditoriaBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "HistorialId")
    private Integer historialId;

    @Column(name = "UsuarioId")
    private Integer usuarioId;

    @Column(name = "Contrasena", length = 256, nullable = false)
    private String contrasena;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "FechaCambio")
    private Date fechaCambio;

    @Column(name = "Estado", length = 1, nullable = false)
    private String estado;
}