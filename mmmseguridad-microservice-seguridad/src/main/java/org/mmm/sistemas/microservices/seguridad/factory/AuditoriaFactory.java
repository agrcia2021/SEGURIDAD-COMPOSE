package org.mmm.sistemas.microservices.seguridad.factory;

import org.mmm.sistemas.microservices.seguridad.utils.Constantes;
import org.mmm.sistemas.seguridad.model.dto.UsuarioDto;
import org.mmm.sistemas.seguridad.model.entity.Auditoria;

import java.util.Date;

public class AuditoriaFactory {

    public static Auditoria crearAuditoria(String accion, String detalle, UsuarioDto request ,
                                           Integer usuarioCreacion) {
        Auditoria auditoria = new Auditoria();
        auditoria.setAccion(accion);
        auditoria.setDetalle(detalle);
        auditoria.setUsuarioId(request.getUsuarioId());
        auditoria.setSistemaId(request.getSistemaId());
        auditoria.setFecha(new Date());
        auditoria.setIp(request.getIp());
        auditoria.setUsuarioCreacion(usuarioCreacion);
        auditoria.setFechaCreacion(new Date());
        auditoria.setEstado(Constantes.ESTADO_ACTIVO);
        return auditoria;
    }
}
