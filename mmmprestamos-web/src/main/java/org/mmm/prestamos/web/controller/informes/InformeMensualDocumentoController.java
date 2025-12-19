package org.mmm.prestamos.web.controller.informes;

import lombok.extern.slf4j.Slf4j;

import java.io.FileInputStream;
import java.io.IOException;
import java.lang.reflect.InvocationTargetException;
import java.nio.file.Files;
import java.util.Map;
import java.io.File;

import javax.servlet.http.HttpServletResponse;

import org.apache.commons.beanutils.BeanUtils;
import org.apache.commons.io.IOUtils;
import org.apache.commons.lang3.SystemUtils;
import org.mmm.prestamos.web.config.ApplicationProperties;
import org.mmm.prestamos.web.controller.GeneralController;
import org.mmm.prestamos.web.controller.helper.ResponseMessage;
import org.mmm.prestamos.web.sender.DocumentoAdjuntoSender;
import org.mmm.prestamos.web.util.SecurityUtil;
import org.mmm.prestamos.web.util.StringUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.multipart.MultipartFile;

@Controller
@Slf4j
public class InformeMensualDocumentoController extends GeneralController {

    @Autowired
    private ApplicationProperties applicationProperties;

    @Autowired
    private DocumentoAdjuntoSender sender;

    @GetMapping("/informes/documentos")
    public String goInformesDocumentosPage(Model model)  {
        log.info("GO TO INFORMES DOCUMENTOS PAGE.......");
   //     model.addAttribute("anioList",  super.obtenerAnios());
//        model.addAttribute("mesList",  super.obtenerMeses());
//        model.addAttribute("documentoAdjuntoForm", new InformeDocumentosRequest());
//        model.addAttribute("documentoAdjuntoUpdateForm", new InformeDocumentosRequest());
        return "informeMensualDocumentosEntidad";
    }

    @GetMapping("/informes/documentos/ver")
    public String verInformesDocumentosPage(Model model)  {
        log.info("VER INFORMES DOCUMENTOS PAGE.......");
//        model.addAttribute("anioList",  super.obtenerAnios());
//        model.addAttribute("mesList",  super.obtenerMeses());
//        model.addAttribute("documentoAdjuntoForm", new InformeDocumentosRequest());
//        model.addAttribute("documentoAdjuntoUpdateForm", new InformeDocumentosRequest());
        return "informeMensualDocumentosEntidadVer";
    }
//
//    @GetMapping("/informes/documentos/get/{id}")
//    public String getDocumentoAdjunto(Model model,
//                                   @ModelAttribute("documentoAdjuntoForm") InformeDocumentosRequest documentoAdjuntoForm,
//                                   @PathVariable("id") String id) {
//        log.info("### getDocumentoAdjunto by id ->", id);
//
//        Integer documentoAdjuntoId = Integer.parseInt(id);
//
//        if (documentoAdjuntoId == -1) {
//            model.addAttribute("documentoAdjuntoForm",new InformeDocumentosRequest() );
//           return "informeMensualDocumentoForm :: informeMensualDocumentoModal";
//        } else {
//            documentoAdjuntoForm = this.getDocumentoAdjuntoRequestFromEntity(sender.getDocumentoAdjuntoById(documentoAdjuntoId));
//            model.addAttribute("documentoAdjuntoUpdateForm", documentoAdjuntoForm);
//            return "informeMensualDocumentoUpdateForm :: informeMensualDocumentoUpdateModal";
//        }
//    }
//
//    private InformeDocumentosRequest getDocumentoAdjuntoRequestFromEntity(InformeDocumentos entity) {
//        InformeDocumentosRequest result = new InformeDocumentosRequest();
//        try {
//            BeanUtils.copyProperties(result, entity );
//            result.setObservaciones(entity.getObservacion());
//        } catch (IllegalAccessException e) {
//            throw new RuntimeException(e);
//        } catch (InvocationTargetException e) {
//            throw new RuntimeException(e);
//        }
//        return result;
//    }
//
//    @PostMapping(value = "/informes/documentos/eliminar/{id}" , produces= MediaType.APPLICATION_JSON_VALUE)
//    public @ResponseBody ResponseMessage eliminarDocumentoAdjunto(@PathVariable("id") String id,
//                                                                 @RequestParam("filenameServer") String filenameServer  ) {
//        log.info("### documento Adjunto eliminar por id -> {}", id);
//        try {
//            Integer documentoAdjuntoId = Integer.parseInt(id);
//            InformeDocumentosRequest adjunto = new InformeDocumentosRequest();
//            adjunto.setUsuarioEliminacion(SecurityUtil.getUsuario().getId());
//            sender.deleteDocumentoAdjunto(documentoAdjuntoId, adjunto);
//            //elimina el archivo
//            String rutaArchivosAdjuntos = obtenerRutaArchivosAdjuntos(SystemUtils.OS_NAME);
//            File archivo = new File(rutaArchivosAdjuntos + filenameServer);
//            boolean estatus = archivo.delete();
//            log.debug("Archivo adjunto eliminado..." + estatus);
//
//            return new ResponseMessage("SUCCESS", "Documento adjunto eliminado");
//        } catch (Exception e) {
//            log.error("### error Documento Adjunto eliminar -> {}", e);
//            return new ResponseMessage("ERROR", e.getMessage());
//        }
//    }
            
//    private String obtenerRutaArchivosAdjuntos(String osName) {
//        if(osName.contains("Win") || osName.contains("win")){
//            return applicationProperties.getRutaAdjuntosInformesWin();
//        }else {
//            return applicationProperties.getRutaAdjuntosInformesLin();
//        }
//    }
//
//    @GetMapping("/informes/documentos/descargar/{filenameServer}")
//    public @ResponseBody void descargarAdjunto(@PathVariable("filenameServer") String filenameServer,
//                                                           @RequestParam("nombreArchivo") String nombreArchivo,
//                                                           HttpServletResponse response) throws IOException {
//        log.debug("descargarAdjunto...");
//        String carpeta = this.obtenerRutaArchivosAdjuntos(SystemUtils.OS_NAME);
//        String nombreServer = filenameServer;
//        log.debug("carpeta="+ carpeta);
//        log.debug("nombreServer="+ nombreServer);
//        log.debug("nombreArchivo="+ nombreArchivo);
//        FileInputStream inputStream = new FileInputStream(new File(carpeta + nombreServer));
//        response.setHeader("Content-Disposition", "attachment; filename=" + nombreArchivo);
//        IOUtils.copy(inputStream, response.getOutputStream());
//        response.flushBuffer();
//    }
//
//
//    @GetMapping("/informes/documentos/previsualizar/{id}")
//    public @ResponseBody void previsualizar(@PathVariable("id") Integer archivoId,
//                                            @RequestParam("nombreArchivo") String nombreArchivo,
//                                            @RequestParam("nombreServer") String nombreServer,
//                                            HttpServletResponse response) throws IOException {
//        log.debug("previsualizar...");
//        String carpeta = this.obtenerRutaArchivosAdjuntos(SystemUtils.OS_NAME);
//
//        log.debug("carpeta="+ carpeta);
//        log.debug("nombreServer="+ nombreServer);
//        log.debug("nombreArchivo="+ nombreArchivo);
//
//        FileInputStream inputStream = new FileInputStream(new File(carpeta + nombreServer));
//        response.setHeader("Content-Disposition", "inline; filename=" + nombreArchivo);
//        String []parts = nombreServer.split("\\.");
//        String formato = parts[1];
//        if (formato.equalsIgnoreCase("PDF")) {
//            response.setContentType("application/pdf; name=\"" + nombreArchivo + "\"");
//        }
//
//        IOUtils.copy(inputStream, response.getOutputStream());
//        response.flushBuffer();
//    }

//    @PostMapping(value = "/informes/documentos/grabar" ,headers = ("content-type=multipart/*"), produces= MediaType.APPLICATION_JSON_VALUE)
//    public @ResponseBody ResponseMessage grabarDocumentoAdjunto(@RequestParam("archivo") MultipartFile archivo,
//                                                                   @ModelAttribute("documentoAdjuntoForm") InformeDocumentosRequest documentoAdjuntoForm,
//                                                                   @RequestParam Map<String, String> requestParams,
//                                                                   BindingResult binding) {
//
//        log.info("### DocumentoAdjunto grabar -> {}", documentoAdjuntoForm);
//        try {
//            if (binding.hasErrors()) {
//                return new ResponseMessage("ERROR", binding.toString());
//            }
//            String carpeta = this.obtenerRutaArchivosAdjuntos(SystemUtils.OS_NAME);
//            String rutaUpload = carpeta;
//            log.info("id informe documento:" +  documentoAdjuntoForm.getInformeDocumentosId());
//
//            if (StringUtil.isEmpty(documentoAdjuntoForm.getInformeDocumentosId())) {
//                //INSERTA
//                documentoAdjuntoForm.setUsuarioCreacion(SecurityUtil.getUsuario().getId());
//                documentoAdjuntoForm.setInformeEntidadesId(documentoAdjuntoForm.getInformeEntidadesId());
//                documentoAdjuntoForm.setNombreArchivo(archivo.getOriginalFilename().toUpperCase());
//                documentoAdjuntoForm.setPathUpload(carpeta);
//
//                log.info("insertando documento Adjunto...........");
//                InformeDocumentos adjuntoResult = sender.insertDocumentoAdjunto(convertEntity(documentoAdjuntoForm));
//
//                Integer id = adjuntoResult.getInformeDocumentosId();
//                String nombre = documentoAdjuntoForm.getNombreArchivo();
//                String extension = nombre.substring(nombre.lastIndexOf(".")).toUpperCase();
//                String nombreServer = "DOC_ADJUNTO_" + id + extension;
//                documentoAdjuntoForm.setNombreServer(nombreServer);
//                //realiza el upload
//                documentoAdjuntoForm.setData(archivo.getBytes());
//                this.uploadArchivo(documentoAdjuntoForm);
//                log.debug("upload ok");
//                InformeDocumentosRequest reqUpdate = new InformeDocumentosRequest();
//                reqUpdate.setNombreServer(nombreServer);
//                reqUpdate.setInformeDocumentosId(id);
//                reqUpdate.setFormato(extension);
//                reqUpdate.setUsuarioModificacion(SecurityUtil.getUsuario().getId());
//                log.info("actualizando Documento Adjunto...........");
//                sender.updateDocumentoAdjunto(reqUpdate.getInformeDocumentosId(), reqUpdate);
//
//                return new ResponseMessage("SUCCESS", "Documento Adjunto registrado");
//            } else {
//                    //ACTUALIZA
//                if (documentoAdjuntoForm.isActualizarAdjunto() == true) {
//                    String filNombreServer = requestParams.get("filNombreServer");
//                    String nombreServer = null;
//                    if (!StringUtil.isEmpty(filNombreServer)) {
//                        nombreServer = filNombreServer;
//                    }
//
//                    //elimina el archivo anterior
//                    File arch = new File(rutaUpload + nombreServer);
//                    boolean estatus = arch.delete();
//
//                    documentoAdjuntoForm.setNombreArchivo(archivo.getOriginalFilename().toUpperCase());
//                    documentoAdjuntoForm.setPathUpload(rutaUpload);
//                    documentoAdjuntoForm.setData(archivo.getBytes());
//
//                    Integer id = documentoAdjuntoForm.getInformeDocumentosId();
//                    String nombre = documentoAdjuntoForm.getNombreArchivo();
//                    String extension = nombre.substring(nombre.lastIndexOf(".")).toUpperCase();
//                    String nombreServernew = "DOC_ADJUNTO_" + id + extension;
//                    documentoAdjuntoForm.setNombreServer(nombreServernew);
//                    //realiza el upload
//                    this.uploadArchivo(documentoAdjuntoForm);
//                    log.debug("upload ok");
//                }
//
//                documentoAdjuntoForm.setUsuarioModificacion(SecurityUtil.getUsuario().getId());
//                log.info("actualizando Documento Adjunto...........");
//                sender.updateDocumentoAdjunto(documentoAdjuntoForm.getInformeDocumentosId(), documentoAdjuntoForm);
//                return new ResponseMessage("SUCCESS", "Requerimiento Adjunto actualizado");
//            }
//        } catch (Exception e) {
//            log.error("### error Documento Adjunto grabar -> {}", e);
//            return new ResponseMessage("ERROR", e.getMessage());
//        }
//    }
//
//
//
//    @PostMapping(value = "/informes/documentos/actualizar" ,headers = ("content-type=multipart/*"), produces= MediaType.APPLICATION_JSON_VALUE)
//    public @ResponseBody ResponseMessage actualizarDocumentoAdjunto(@RequestParam("archivo") MultipartFile archivo,
//                                                                @ModelAttribute("documentoAdjuntoUpdateForm") InformeDocumentosRequest documentoAdjuntoForm,
//                                                                @RequestParam Map<String, String> requestParams,
//                                                                BindingResult binding) {
//
//        log.info("### DocumentoAdjunto actulizar -> {}", documentoAdjuntoForm);
//        try {
//            if (binding.hasErrors()) {
//                return new ResponseMessage("ERROR", binding.toString());
//            }
//            String carpeta = this.obtenerRutaArchivosAdjuntos(SystemUtils.OS_NAME);
//            String rutaUpload = carpeta;
//            log.info("id informe documento:" +  documentoAdjuntoForm.getInformeDocumentosId());
//
//
//                //ACTUALIZA
//                if (documentoAdjuntoForm.isActualizarAdjunto() == true) {
//                    String filNombreServer = requestParams.get("nombreServer");
//                    String nombreServer = null;
//                    if (!StringUtil.isEmpty(filNombreServer)) {
//                        nombreServer = filNombreServer;
//                    }
//
//                    //elimina el archivo anterior
//                    File arch = new File(rutaUpload + nombreServer);
//                    boolean estatus = arch.delete();
//
//                    documentoAdjuntoForm.setNombreArchivo(archivo.getOriginalFilename().toUpperCase());
//                    documentoAdjuntoForm.setPathUpload(rutaUpload);
//                    documentoAdjuntoForm.setData(archivo.getBytes());
//
//                    Integer id = documentoAdjuntoForm.getInformeDocumentosId();
//                    String nombre = documentoAdjuntoForm.getNombreArchivo();
//                    String extension = nombre.substring(nombre.lastIndexOf(".")).toUpperCase();
//                    String nombreServernew = "DOC_ADJUNTO_" + id + extension;
//                    documentoAdjuntoForm.setNombreServer(nombreServernew);
//                    //realiza el upload
//                    this.uploadArchivo(documentoAdjuntoForm);
//                    log.debug("upload ok");
//                }
//
//                documentoAdjuntoForm.setUsuarioModificacion(SecurityUtil.getUsuario().getId());
//                log.info("actualizando Documento Adjunto...........");
//                sender.updateDocumentoAdjunto(documentoAdjuntoForm.getInformeDocumentosId(), documentoAdjuntoForm);
//                return new ResponseMessage("SUCCESS", "Requerimiento Adjunto actualizado");
//
//        } catch (Exception e) {
//            log.error("### error Documento Adjunto grabar -> {}", e);
//            return new ResponseMessage("ERROR", e.getMessage());
//        }
//    }
//
//                private InformeDocumentos convertEntity(InformeDocumentosRequest request) {
//                    InformeDocumentos result = new InformeDocumentos();
//                    result.setInformeEntidadesId(request.getInformeEntidadesId());
//                    result.setParametroIdTipoAdjuntoId(request.getParametroIdTipoAdjuntoId());
//                    result.setNombreArchivo(request.getNombreArchivo());
//                    result.setObservacion(request.getObservaciones());
//                    result.setUsuarioCreacion(request.getUsuarioCreacion());
//                    return result;
//                }
//
//                private void uploadArchivo(InformeDocumentosRequest request) {
//        try {
//            File file = new File(request.getPathUpload() + request.getNombreServer());
//            if (!file.getParentFile().exists()) {
//                file.getParentFile().mkdirs();
//            }
//            Files.write(file.toPath(), request.getData());
//        } catch (Exception e) {
//            throw new RuntimeException(e);
//        }
//    }
    
}
