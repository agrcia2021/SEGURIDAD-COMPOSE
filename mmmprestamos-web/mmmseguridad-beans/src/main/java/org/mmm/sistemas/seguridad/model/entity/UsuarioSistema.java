package org.mmm.sistemas.seguridad.model.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;



@Entity
@Table(name="UsuarioSistema", catalog="PE_MMM_APPS_SECURITY",  schema="dbo")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioSistema extends AuditoriaBase  {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer usuarioSistemaId;

    @Column(name = "UsuarioId")
    private Integer usuarioId;

    @Column(name = "SistemaId")
    private Integer sistemaId;

    @Column(name = "Activo", length = 1)
    private String activo;

    @Column(name = "Estado", length = 1, nullable = false)
    private String estado;
    
}