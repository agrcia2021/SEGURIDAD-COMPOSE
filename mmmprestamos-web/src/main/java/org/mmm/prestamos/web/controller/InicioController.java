package org.mmm.prestamos.web.controller;

import org.mmm.prestamos.web.util.SecurityUtil;
import org.mmm.sistemas.seguridad.model.dto.UsuarioDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import javax.servlet.http.HttpServletRequest;

@Controller
public class InicioController {

	private static final Logger log = LoggerFactory.getLogger(InicioController.class);

	@GetMapping("/")
	public String index() {
		return /*SecurityUtil.isAnonymous() ? "index" : */"redirect:/inicio";
	}

	@GetMapping("/inicio")
	public String inicioPage(Model model, HttpServletRequest request) {
		log.info("### inicio page ###");
		UsuarioDto usuario = SecurityUtil.getUsuario(request.getSession());
		model.addAttribute("usuario", usuario);
		return "inicio";
	}

}
