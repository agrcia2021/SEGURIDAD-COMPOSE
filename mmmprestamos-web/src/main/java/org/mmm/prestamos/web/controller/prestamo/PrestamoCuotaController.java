package org.mmm.prestamos.web.controller.prestamo;

import org.apache.commons.io.IOUtils;
import org.mmm.prestamos.web.config.ApplicationProperties;
import org.mmm.prestamos.web.controller.GeneralController;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;

@Controller
public class PrestamoCuotaController extends GeneralController {

    @Autowired
    private ApplicationProperties applicationProperties;

    @GetMapping("/prestamo/pagocuotas/{id}")
    public String goCronogramaCuotasPrestamo(Model model, HttpServletRequest servletRequest,
                                       @PathVariable("id") String id,
                                       @RequestParam(value = "codigo") String codigo) {
        log.info("### goPagoCuotasPrestamo by id ->", id);
        model.addAttribute("idPrestamo", id);
        model.addAttribute("codigoPrestamo", codigo);
        model.addAttribute("urlPrestamos", super.getUrlMicroservicePrestamos());
        return "prestamoPagoCuotas";
    }

    @GetMapping("/prestamo/cuotas/descargar/{filenameServer}")
    public @ResponseBody void descargarAdjunto(@PathVariable("filenameServer") String filenameServer,
                                               @RequestParam("nombreArchivo") String nombreArchivo,
                                               HttpServletResponse response) throws IOException {
        log.debug("descargarAdjunto...");
        String carpeta = applicationProperties.getRutaAdjuntosPrestamo();
        String nombreServer = filenameServer;
        log.debug("carpeta="+ carpeta);
        log.debug("nombreServer="+ nombreServer);
        log.debug("nombreArchivo="+ nombreArchivo);
        FileInputStream inputStream = new FileInputStream(new File(carpeta + nombreServer));
        response.setHeader("Content-Disposition", "attachment; filename=" + nombreArchivo);
        IOUtils.copy(inputStream, response.getOutputStream());
        response.flushBuffer();
    }

}
