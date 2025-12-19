package org.mmm.prestamos.web.controller.reportes;

import lombok.extern.slf4j.Slf4j;
import org.apache.commons.io.IOUtils;
import org.apache.commons.lang3.SystemUtils;
import org.mmm.prestamos.web.config.ApplicationProperties;
import org.mmm.prestamos.web.controller.GeneralController;
import org.mmm.prestamos.web.util.ReportUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
//import org.mmm.sistemas.informes.model.beans.ReporteRequest;

import javax.servlet.http.HttpServletResponse;
import javax.sql.DataSource;
import java.io.InputStream;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.Calendar;
import java.util.HashMap;
import java.util.Map;

@Controller
@Slf4j
public class ReportesController extends GeneralController {

    @Autowired
    @Qualifier(value = "dsPrestamos")
    private DataSource dataSource;

    @Autowired
    private ApplicationProperties applicationProperties;

    @GetMapping("/reportes/estadocuente/ver/{id}")
    public String reporteEstadoCuentaVerPage(Model model, @PathVariable("id") String idPrestamo){
        log.info("### reporteEstadoCuentaVerPage id -> {}", idPrestamo);
        model.addAttribute("idPrestamo", idPrestamo);
        return "reporteVer";
    }


    @GetMapping("/reportes/cronogramapagos/ver/{id}")
    public String reporteCronogramaPagosVerPage(Model model, @PathVariable("id") String idPrestamo){
        log.info("### reporteCronogramaPagosVerPage id -> {}", idPrestamo);
        model.addAttribute("idPrestamo", idPrestamo);
        return "reporteVer";
    }

    @GetMapping("/reportes/prestamo/generar")
    public void generarReportePrestamo(@RequestParam("prestamoId") String prestamoId,
                               @RequestParam("tipoReporte") String tipoReporte,
                               @RequestParam("prestamoCodigo") String prestamoCodigo,
                               @RequestParam("prestamoEstado") String prestamoEstado,
                               @RequestParam("montoPrestado") String montoPrestado,
                               @RequestParam("cuotasPagadas") String cuotasPagadas,
                               @RequestParam("montoPagado") String montoPagado,
                               @RequestParam("saldoRestante") String saldoRestante,
                               @RequestParam(value = "pdf", defaultValue = "true") boolean pdf,
                               @RequestParam(value = "inline", defaultValue = "true") boolean inline,
                               HttpServletResponse response)
            throws Exception {
        log.info("GENERANDO REPORTE DE PRESTAMO-------------");
        String nombreReporteJasper= null;

        if(Integer.parseInt(tipoReporte) ==1){
            nombreReporteJasper="reporteCronogramaPagos.jasper";
        }else if(Integer.parseInt(tipoReporte) ==2){
            nombreReporteJasper="reporteEstadoCuenta.jasper";
        }

        byte[] bytes =null;
        String rutaJasper;
        String nombrePdf=null;
        InputStream in = null;
        try {
            //obtiene la data para el reporte
            Map<String, Object> parametros = new HashMap<>();
            parametros.put("p_codPrestamo", prestamoCodigo);
            parametros.put("p_estadoPrestamo", prestamoEstado);
            parametros.put("p_montoPrestado", montoPrestado);
            parametros.put("p_cuotasPagadas", cuotasPagadas);
            parametros.put("p_montoPagado", montoPagado);
            parametros.put("p_saldoRestante", montoPagado);
            parametros.put("p_prestamoId", Integer.parseInt(prestamoId));

            String reportPath = null;
            String rutaLogo = null;
            String os = SystemUtils.OS_NAME;
            if (os.contains("Win") || os.contains("win")) {
                reportPath = applicationProperties.getRutaReportePrestamosWin();
                rutaLogo = applicationProperties.getRutaLogoMMMWin();
            } else {
                reportPath = applicationProperties.getRutaReportePrestamosLin();
                rutaLogo = applicationProperties.getRutaLogoMMMLin();
            }
            parametros.put("p_rutaLogo", rutaLogo);
            parametros.put("p_rutaReportes", reportPath);
            File arch = new File(reportPath);
            rutaJasper = arch + "/" + nombreReporteJasper;
            log.info("### carpeta de reportes: " + arch);

            //obtener año y mes actual
            Calendar calendar = Calendar.getInstance();
            int year = calendar.get(Calendar.YEAR);
            int month = calendar.get(Calendar.MONTH) + 1;
            String mes = String.format("%02d", month);
            String anio = String.valueOf(year);


            try (Connection connection = dataSource.getConnection()) {
                if (pdf) {
                    log.info("GENERANDO PDF DE REPORTE-------------");
                    bytes = ReportUtil.exportReportToPdf(connection, rutaJasper,parametros);
                    if(Integer.parseInt(tipoReporte) ==1){
                        nombrePdf = "REPORTE_CRONOGRAMA_PAGOS_" + prestamoCodigo + "_" + anio + "_" + mes + ".pdf";
                    }else  if(Integer.parseInt(tipoReporte) ==2){
                        nombrePdf = "REPORTE_ESTADO_CUENTA_" + prestamoCodigo + "_" + anio + "_" + mes + ".pdf";
                    }

                }
                in = new ByteArrayInputStream(bytes);

                response.setHeader("Content-disposition", "inline; filename=\"" + nombrePdf + "\"");
                response.setContentType("application/pdf");
                IOUtils.copy(in, response.getOutputStream());
                in.close();
            } catch (SQLException eX) {
                log.error("error al generar reporte:", eX);
            }
        } catch (Exception ex) {
            log.error("error al generar reporte:", ex);
            throw ex;
        }finally {
            if (in != null) {
                in.close();
            }
        }

    }





}