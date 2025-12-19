package org.mmm.prestamos.web.config;

import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Configuration
@Getter
public class ApplicationProperties {

    @Value("${spring.mail.username}")
    private String mailUsername;

    @Value("${modulo.nombre}")
    private String moduloName;

    @Value("${modulo.nombre}")
    private String modulo;

    @Value("${modulo.url}")
    private String moduloUrl;

    @Value("${modulo.anio}")
    private String moduloAnio;

    @Value("${modulo.version}")
    private String moduloVersion;

    @Value("${modulo.logo.icono}")
    private String logoIcono;

    @Value("${modulo.logo.color}")
    private String logoColor;

    @Value("${num-regs-pagina}")
    private Integer numRegsPorPagina;

    @Value("${url-microservice-prestamos}")
    private String urlMicroservicePrestamos;

    @Value("${url-microservice-seguridad}")
    private String urlMicroserviceSeguridad;

    @Value("${ruta-reportes-prestamos-win}")
    private String rutaReportePrestamosWin;

    @Value("${ruta-reportes-prestamos-lin}")
    private String rutaReportePrestamosLin;

    @Value("${ruta-reportes-logoMMM-win}")
    private String rutaLogoMMMWin;

    @Value("${ruta-reportes-logoMMM-lin}")
    private String rutaLogoMMMLin;

    @Value("${ruta-adjuntos-prestamos-win}")
    private String rutaAdjuntosInformesWin;

    @Value("${ruta-adjuntos-prestamos-lin}")
    private String rutaAdjuntosInformesLin;

    public String getRutaAdjuntosPrestamo() {
        if(System.getProperty("os.name").startsWith("Win")){
            return rutaAdjuntosInformesWin;
        }else {
            return rutaAdjuntosInformesLin;
        }

    }

}
