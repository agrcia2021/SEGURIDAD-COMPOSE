package org.mmm.sistemas.microservices.seguridad.repository;

public interface UsuarioSistemaProjection {
    Integer getUsuarioId();
    String getTipoUsuario();
    String getTipoCliente();
    String getNombres();
    String getCodigo();
    String getComentarios();
}