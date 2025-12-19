package org.mmm.prestamos.web.controller.prestamo;

import org.apache.commons.io.IOUtils;
import org.mmm.prestamos.web.config.ApplicationProperties;
import org.mmm.prestamos.web.controller.GeneralController;
import org.mmm.prestamos.web.controller.helper.ResponseMessage;
import org.mmm.prestamos.web.model.Prestamo;
import org.mmm.prestamos.web.model.PrestamoAdjuntoDto;
import org.mmm.prestamos.web.model.PrestamoBusquedaDto;
import org.mmm.prestamos.web.model.PrestamoRequest;
import org.mmm.prestamos.web.util.ConstantsUtil;
import org.mmm.sistemas.seguridad.model.dto.UsuarioDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;


import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Controller
public class PrestamoController  extends GeneralController {

    @Autowired
    private ApplicationProperties applicationProperties;

    private final RestTemplate restTemplate = new RestTemplate();

    @GetMapping("/prestamos")
    public String goPrestamosPage(Model model, HttpServletRequest request)  {
        log.info("GO TO PRESTAMOS PAGE.......");
        model.addAttribute("urlPrestamosMs",  super.getUrlMicroservicePrestamos());
        return "prestamos";
    }

    @PostMapping(value="/prestamos/list", produces = MediaType.APPLICATION_JSON_VALUE, consumes = MediaType.APPLICATION_JSON_VALUE)
    public @ResponseBody ResponseMessage listarPrestamos(@RequestBody PrestamoBusquedaDto filtroBusqueda, HttpServletRequest request ){
        try {

            log.info("### listarPrestamos by zonaId: {}, congregacionId: {}", filtroBusqueda.getZonaId(), filtroBusqueda.getCongregacionId());

            String backendUrl = applicationProperties.getUrlMicroservicePrestamos() + "/prestamos/list";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<PrestamoBusquedaDto> entity = new HttpEntity<>(filtroBusqueda, headers);

            ResponseEntity<List> responseEntity = restTemplate.exchange(backendUrl, HttpMethod.POST, entity, List.class );
            List<Prestamo> lstPrestamos = responseEntity.getBody()!=null ? (List<Prestamo>)responseEntity.getBody() : new ArrayList<>();
            log.info("### listarPrestamos found: {} prestamos", lstPrestamos.size());
            return new ResponseMessage("SUCCESS", null, lstPrestamos);
        } catch (Exception e) {
            log.error("Error al listar prestamos", e);
            return new ResponseMessage("ERROR", e.getMessage(), null);
        }

    }

    @PostMapping(value="/prestamos/cliente/list", produces = MediaType.APPLICATION_JSON_VALUE, consumes = MediaType.APPLICATION_JSON_VALUE)
    public @ResponseBody ResponseMessage listarPrestamosCliente(@RequestBody PrestamoBusquedaDto filtroBusqueda, HttpServletRequest request ){
        try {

            log.info("### listarPrestamosCliente by usuarioCreacion: {}", filtroBusqueda.getUsuarioCreacion());

            String backendUrl = applicationProperties.getUrlMicroservicePrestamos() + "/prestamos/cliente/list";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<PrestamoBusquedaDto> entity = new HttpEntity<>(filtroBusqueda, headers);

            ResponseEntity<List> responseEntity = restTemplate.exchange(backendUrl, HttpMethod.POST, entity, List.class );
            List<Prestamo> lstPrestamos = responseEntity.getBody()!=null ? (List<Prestamo>)responseEntity.getBody() : new ArrayList<>();
            log.info("### listarPrestamosCliente found: {} prestamos", lstPrestamos.size());
            return new ResponseMessage("SUCCESS", null, lstPrestamos);
        } catch (Exception e) {
            log.error("Error al listar prestamos cliente", e);
            return new ResponseMessage("ERROR", e.getMessage(), null);
        }

    }
    @GetMapping("/prestamo/nuevo")
    public String goPrestamoNuevo(Model model) {        
        model.addAttribute("urlPrestamos",  super.getUrlMicroservicePrestamos());
        return "prestamoForm";
    }

    @GetMapping("/prestamo/edit/{id}")
    public String goEditPrestamo(Model model,
                                 HttpServletRequest servletRequest,
                                 @PathVariable("id") String id) {
        log.info("### goEditPrestamo by id ->", id);
        model.addAttribute("idPrestamo", id);
        model.addAttribute("urlPrestamos",  super.getUrlMicroservicePrestamos());
        return "prestamoEditForm";
    }

    @PostMapping(value = "/prestamos/countUser/byTipoCliente", produces = MediaType.APPLICATION_JSON_VALUE, consumes = MediaType.APPLICATION_JSON_VALUE)
    public @ResponseBody ResponseMessage contarUsuarioPorTipoCliente(@RequestBody UsuarioDto usuarioDto, HttpServletRequest request) {
        try {
            log.info("### contarUsuarioPorTipoCliente by usuarioDto: {}", usuarioDto);
            String url = applicationProperties.getUrlMicroserviceSeguridad() + "/api/user/count/byTipoCliente";

            String jwtToken = (String) request.getSession().getAttribute("jwtToken");
            UsuarioDto usuarioSession = (UsuarioDto)request.getSession().getAttribute("usuario");
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + jwtToken);
            headers.set("IdSistema", String.valueOf(ConstantsUtil.SECURITY_ID_SISTEMA_PRESTAMOS));

            usuarioDto.setIp(request.getRemoteAddr());
            usuarioDto.setSistemaId(ConstantsUtil.SECURITY_ID_SISTEMA_PRESTAMOS);

            HttpEntity<UsuarioDto> entity = new HttpEntity<>(usuarioDto, headers);
            ResponseEntity<Integer> responseEntity = restTemplate.exchange(url, HttpMethod.POST, entity, Integer.class);
            Integer result = responseEntity.getBody()!=null ? (Integer)responseEntity.getBody() : Integer.valueOf(-1);
            return new ResponseMessage("SUCCESS", null, result);
        } catch (Exception e) {
            log.error("Error al contar usuarios por tipo de cliente", e);
            return new ResponseMessage("ERROR", e.getMessage(), null);
        }
    }

    @PostMapping("/prestamos/eliminar/{id}")
    public @ResponseBody ResponseMessage eliminarPrestamo(@PathVariable("id") Long id,
                                                          @RequestBody UsuarioDto usuarioDto,
                                                          HttpServletRequest request) {
        try {
            log.info("### eliminarPrestamo by id ->", id);
            String url = applicationProperties.getUrlMicroservicePrestamos() + "/prestamos/delete/" + id;
            UsuarioDto usuarioSession = (UsuarioDto)request.getSession().getAttribute("usuario");
            RestTemplate restTemplate = new RestTemplate();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            PrestamoRequest prestamoRequest = new PrestamoRequest();
            prestamoRequest.setUsuarioEliminacion(usuarioSession.getUsuarioId());
            HttpEntity<PrestamoRequest> entity = new HttpEntity<>(prestamoRequest, headers);
            ResponseEntity<Void> responseEntity = restTemplate.exchange(url, HttpMethod.POST, entity, Void.class);
            log.info("### eliminarPrestamo correctamente...");
            return new ResponseMessage("SUCCESS", null, null);
        } catch (Exception e) {
            log.error("Error al eliminar usuario", e);
            return new ResponseMessage("ERROR", e.getMessage(), null);
        }
    }


    @GetMapping("/prestamo/adjuntos/descargar/{filenameServer}")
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


    @GetMapping("/prestamo/adjuntos/previsualizar/{id}")
    public @ResponseBody void previsualizar(@PathVariable("id") Integer archivoId,
                                            @RequestParam("nombreArchivo") String nombreArchivo,
                                            @RequestParam("nombreServer") String nombreServer,
                                            HttpServletResponse response) throws IOException {
        log.debug("previsualizar...");
        String carpeta = applicationProperties.getRutaAdjuntosPrestamo();

        log.debug("carpeta="+ carpeta);
        log.debug("nombreServer="+ nombreServer);
        log.debug("nombreArchivo="+ nombreArchivo);

        FileInputStream inputStream = new FileInputStream(new File(carpeta + nombreServer));
        response.setHeader("Content-Disposition", "inline; filename=" + nombreArchivo);
        String []parts = nombreServer.split("\\.");
        String formato = parts[1];
        if (formato.equalsIgnoreCase("PDF")) {
            response.setContentType("application/pdf; name=\"" + nombreArchivo + "\"");
        }


        IOUtils.copy(inputStream, response.getOutputStream());
        response.flushBuffer();
    }


    @PostMapping(value = "/prestamo/adjuntos/delete/{id}" , produces= MediaType.APPLICATION_JSON_VALUE)
    public @ResponseBody ResponseMessage eliminarArchivoAdjunto(@PathVariable("id") String id,
                                                                      HttpServletRequest request,
                                                                      @RequestParam("filenameServer") String filenameServer  ) {
        log.info("### Archivo Adjunto eliminar por id -> {}", id);
        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = new HttpHeaders();
        try {
            String url = applicationProperties.getUrlMicroservicePrestamos() + "/prestamos/adjuntos/delete";
            UsuarioDto usuarioSession = (UsuarioDto)request.getSession().getAttribute("usuario");

            Integer archivoAdjuntoId = Integer.parseInt(id);
            PrestamoAdjuntoDto adjuntoDto = new PrestamoAdjuntoDto();
            adjuntoDto.setUsuarioEliminacion(usuarioSession.getUsuarioId());
            adjuntoDto.setPrestamoAdjuntosId(Integer.parseInt(id));

            //actualiza registro
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<PrestamoAdjuntoDto> entity = new HttpEntity<>(adjuntoDto, headers);
            ResponseEntity<Void> responseEntity = restTemplate.exchange(url, HttpMethod.POST, entity, Void.class);

            //elimina el archivo
            File archivo = new File(applicationProperties.getRutaAdjuntosPrestamo() + filenameServer);
            boolean estatus = archivo.delete();
            log.debug("Archivo adjunto eliminado...");
            return new ResponseMessage("SUCCESS", "Archivo Adjunto eliminado");
        } catch (Exception e) {
            log.error("### error Archivo Adjunto eliminar -> {}", e);
            return new ResponseMessage("ERROR", e.getMessage());
        }
    }



}