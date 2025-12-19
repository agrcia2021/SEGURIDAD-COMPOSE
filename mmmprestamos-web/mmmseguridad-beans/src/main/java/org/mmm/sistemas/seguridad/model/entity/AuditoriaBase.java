package org.mmm.sistemas.seguridad.model.entity;

import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;


import java.io.Serializable;
import java.util.Date;

@MappedSuperclass
@Getter
@Setter
@AllArgsConstructor
public class AuditoriaBase implements Serializable {

    @Column(name="UsuarioCreacion")
    private Integer usuarioCreacion;

    @Column(name="FechaCreacion")
    @Temporal(TemporalType.TIMESTAMP)
    private Date fechaCreacion;

    @Column(name="UsuarioModificacion")
    private Integer usuarioModificacion;

    @Column(name="FechaModificacion")
    @Temporal(TemporalType.TIMESTAMP)
    private Date fechaModificacion;

    @Column(name="UsuarioEliminacion")
    private Integer usuarioEliminacion;

    @Column(name="FechaEliminacion")
    @Temporal(TemporalType.TIMESTAMP)
    private Date fechaEliminacion;

    public AuditoriaBase(){

    }
}