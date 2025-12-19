package org.mmm.sistemas.seguridad.model.entity;

import jakarta.persistence.*;
import lombok.*;


@Entity(name = "Parametro")
@Table(name="Parametro", catalog="PE_MMM_APPS_SECURITY",  schema="dbo")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Parametro extends AuditoriaBase {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ParametroId")
    private Integer parametroId;

    @Column(name = "Codigo", length = 3)
    private String codigo;

    @Column(name = "Nombre", length = 60)
    private String nombre;

    @Column(name = "Descripcion", length = 200)
    private String descripcion;

    @Column(name = "Tipo", length = 1)
    private String tipo;    

    @Column(name = "Estado", length = 1, nullable = false)
    private String estado;

}
