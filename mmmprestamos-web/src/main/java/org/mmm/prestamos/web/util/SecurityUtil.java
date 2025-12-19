package org.mmm.prestamos.web.util;



import org.mmm.sistemas.seguridad.model.dto.UsuarioDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import javax.servlet.http.HttpSession;


public class SecurityUtil {
	
	private static final Logger log = LoggerFactory.getLogger(SecurityUtil.class);

	private static String ANONYMOUS = "anonymous";
	private static UsuarioDto usuario;

//	public static void storeToken(String jwtToken) {
//		SecurityContextHolder.getContext().setAuthentication(new JwtAuthenticationToken(jwtToken));
//
//
//	}
	/**
	 * Obtiene el usuario autenticado en el sistema
	 * @return Bean Usuario
	 */
	public static UsuarioDto getUsuario(HttpSession session) {
		try {
			usuario = (UsuarioDto)session.getAttribute("usuario");
		} catch (Exception e) {
			log.error("### error SecurityUtil>getUsuario <- {}", e.toString());
			usuario = new UsuarioDto();
			usuario.setCodigo(ANONYMOUS);
		}
		return usuario;
	}
	
	public static String getUsuarioString() {
		String strUsuario = ANONYMOUS;
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
		if (authentication != null) {
			String principal = authentication.getName();
			if (principal != null) {
				strUsuario = principal;
			}
		}
		return strUsuario;
	}
	
	public static boolean isAnonymous() {
		return false;
	}

	public static boolean isAnonymous(UsuarioDto u) {
		return ANONYMOUS.equals(u.getCodigo());
	}
	
//	public static String getGrupoPaisesId(String grupoPaisesId) {
//		String ret = null;
//		if (usuario.getTipoAlcance().equalsIgnoreCase("GRUPO DE PAISES")) {
//			ret = usuario.getGrupoPaisAlcance().getId().toString();
//		} else {
//			ret = grupoPaisesId;
//		}
//		return ret;
//	}
//
//	public static String getPaisCodigo(String paisCodigo) {
//		String ret = null;
//		if (usuario.getTipoAlcance().equalsIgnoreCase("PAIS")) {
//			ret = usuario.getPaisAlcance().getCodigo();
//		} else {
//			ret = paisCodigo;
//		}
//		return ret;
//	}
	
//	public static Pais getPais(Pais pais) {
//		Pais ret = null;
//		String tipoAlcance = usuario.getTipoAlcance();
//
//		switch (tipoAlcance) {
//			case "GRUPO DE PAISES":
//				ret = pais;
//				break;
//
//			case "PAIS":
//			case "GRUPO DE ZONAS":
//			case "ZONA":
//				ret = new Pais(usuario.getPais().getCodigo(),
//								usuario.getPais().getNombre());
//				break;
//
//			default:
//				ret = pais;
//				break;
//		}
//
//		return ret;
//	}
	
//	public static String getGrupoZonaId(String grupoZonaId) {
//		String ret = null;
//		if (usuario.getTipoAlcance().equalsIgnoreCase("GRUPO DE ZONAS")) {
//			ret = usuario.getGrupoZonaAlcance().getId().toString();
//		} else {
//			ret = grupoZonaId;
//		}
//		return ret;
//	}
	
//	public static String getZonaId(String zonaId) {
//		String ret = null;
//		if (usuario.getTipoAlcance().equalsIgnoreCase("ZONA")) {
//			ret = usuario.getZonaAlcance().getId().toString();
//		} else {
//			ret = zonaId;
//		}
//		return ret;
//	}
//
//	public static Zona getZona(Zona zona) {
//		Zona ret = null;
//		String tipoAlcance = usuario.getTipoAlcance();
//
//		switch (tipoAlcance) {
//			case "GRUPO DE PAISES":
//			case "PAIS":
//			case "GRUPO DE ZONAS":
//				ret = zona;
//				break;
//
//			case "ZONA":
//				ret = new Zona(usuario.getZonaAlcance().getId(),
//								usuario.getZonaAlcance().getNombre());
//				break;
//
//			default:
//				ret = zona;
//				break;
//		}
//
//		return ret;
//	}
	
}
