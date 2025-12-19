package org.mmm.prestamos.web.controller.prestamo;

import org.mmm.prestamos.web.config.ApplicationProperties;
import org.mmm.prestamos.web.controller.GeneralController;
import org.mmm.prestamos.web.controller.helper.ResponseMessage;
import org.mmm.prestamos.web.model.Prestamo;
import org.mmm.prestamos.web.model.PrestamoBusquedaDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import javax.servlet.http.HttpServletRequest;
import java.util.ArrayList;
import java.util.List;

@Controller
public class PrestamoCronogramaController extends GeneralController {

    @Autowired
    private ApplicationProperties applicationProperties;

    private final RestTemplate restTemplate = new RestTemplate();


    @GetMapping("/prestamo/cronograma/{id}")
    public String goCronogramaPrestamo(Model model, HttpServletRequest servletRequest,
                                       @PathVariable("id") String id,
                                       @RequestParam(value = "codigo") String codigo) {
        log.info("### goCronogramaPrestamo by id ->", id);
        model.addAttribute("idPrestamo", id);
        model.addAttribute("codigoPrestamo", codigo);
        model.addAttribute("urlPrestamos", super.getUrlMicroservicePrestamos());
        return "prestamoCronograma";
    }

}
