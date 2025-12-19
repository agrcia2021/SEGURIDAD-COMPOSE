package org.mmm.sistemas.microservices.seguridad.repository;

import org.mmm.sistemas.seguridad.model.entity.Usuarios;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuarios, Integer> {
    
  //  List<Usuarios> findByCodigo(String codigo);
  @Query(value = "EXEC PE_MMM_APPS_SECURITY.dbo.sp_GetUsuariosPorCodigo :codigo", nativeQuery = true)
  List<Usuarios> findByCodigo(@Param("codigo") String codigo);

    Optional<Usuarios> findByCodigoAndEstado(String codigo, String estado);

    @Query(value = "SELECT " +
            "u.UsuarioId as usuarioId, " +
            "ISNULL(PE_MMM_APPS_SECURITY.dbo.f_ObtenerDescripcionParametro(u.ParametroIdTipoUsuario), '') as tipoUsuario, " +
            "ISNULL(PE_MMM_APPS_SECURITY.dbo.f_ObtenerDescripcionParametro(u.ParametroIdTipoCliente), '') as tipoCliente, " +
            "CONCAT(u.Nombres, ' ', u.Apellidos) as nombres, " +
            "u.Codigo as codigo, " +
            "ISNULL(u.Comentarios, '') as comentarios " +
            "FROM PE_MMM_APPS_SECURITY.dbo.Usuarios u " +
            "INNER JOIN PE_MMM_APPS_SECURITY.dbo.UsuarioSistema s on u.UsuarioId = s.UsuarioId " +
            "WHERE u.Estado = 'A' " +
            "AND u.Activo = '1' " +
            "AND s.SistemaId = :parIdSistema " +
            "AND (:parIdTipoUsuario IS NULL OR u.ParametroIdTipoUsuario = :parIdTipoUsuario) " +
            "AND (:parIdTipoCliente IS NULL OR u.ParametroIdTipoCliente = :parIdTipoCliente) " +
            "AND (:parCodUsuario IS NULL OR u.Codigo LIKE CONCAT('%', :parCodUsuario, '%')) " +
            "ORDER BY u.UsuarioId",
            nativeQuery = true)
    List<UsuarioSistemaProjection> listarUsuariosSistema(@Param("parIdSistema") Integer idSistema,
                                          @Param("parIdTipoUsuario") Integer idTipoUsuario,
                                         @Param("parIdTipoCliente") Integer idTipoCliente,
                                         @Param("parCodUsuario") String codUsuario
                                         );


    Optional<Usuarios> findByUsuarioId(Integer usuarioId);

    @Query(value = "SELECT u.UsuarioId FROM PE_MMM_APPS_SECURITY.dbo.Usuarios u " +
            "INNER JOIN PE_MMM_APPS_SECURITY.dbo.UsuarioSistema us ON u.UsuarioId = us.UsuarioId AND us.SistemaId = :sistemaId " +
            "WHERE u.ParametroIdTipoUsuario = 3 " +
            "AND u.ZonaId = :zonaId " +
            "AND u.CongregacionId = :congregacionId " +
            "AND (:personaId IS NULL OR u.PersonaId = :personaId) " +
            "AND u.Estado = 'A' " +
            "AND u.Activo = 1",
            nativeQuery = true)
    Integer contarUsuariosPorTipoClientePersona(
            @Param("sistemaId") Integer sistemaId,
            @Param("zonaId") Integer zonaId,
            @Param("congregacionId") Integer congregacionId,
            @Param("personaId") Integer personaId
    );




}