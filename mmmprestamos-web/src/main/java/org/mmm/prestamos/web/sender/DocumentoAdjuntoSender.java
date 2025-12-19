package org.mmm.prestamos.web.sender;

import org.mmm.prestamos.web.config.ApplicationProperties;
import org.mmm.prestamos.web.util.RestTemplateUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class DocumentoAdjuntoSender {

    @Autowired
    private ApplicationProperties applicationProperties;

//    public void deleteDocumentoAdjunto(Integer documentoAdjuntoId, InformeDocumentosRequest request) {
//        String url = applicationProperties.getUrlMicroserviceInformes() + "/informedocumentos/delete/" + documentoAdjuntoId;
//        RestTemplateUtil.callPostForObjectVoid(url, request);
//    }
//
//    public InformeDocumentos insertDocumentoAdjunto(InformeDocumentos request) {
//        String url = applicationProperties.getUrlMicroserviceInformes() + "/informedocumentos/insert";
//        return RestTemplateUtil.callPostForObject(url, request, InformeDocumentos.class);
//    }
//
//    public InformeDocumentos updateDocumentoAdjunto(Integer informeDocumentosId, InformeDocumentosRequest request) {
//        String url = applicationProperties.getUrlMicroserviceInformes() + "/informedocumentos/update/" + informeDocumentosId;
//        return RestTemplateUtil.callPostForObject(url, request, InformeDocumentos.class);
//    }
//
//    public InformeDocumentos getDocumentoAdjuntoById(Integer documentoAdjuntoId) {
//        String url = applicationProperties.getUrlMicroserviceInformes() + "/informedocumentos/get/" + documentoAdjuntoId;
//        return RestTemplateUtil.callGetForObject(url, InformeDocumentos.class);
//    }

}
