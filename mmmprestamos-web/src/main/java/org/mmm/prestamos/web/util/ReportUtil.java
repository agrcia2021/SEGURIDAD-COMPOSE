package org.mmm.prestamos.web.util;

import lombok.extern.slf4j.Slf4j;
import net.sf.jasperreports.engine.*;
import net.sf.jasperreports.engine.query.QueryExecuterFactory;
import net.sf.jasperreports.engine.util.JRLoader;

import java.sql.Connection;
import java.util.HashMap;
import java.util.Map;

@Slf4j
public class ReportUtil {

        public static byte[] exportReportToPdf(Connection connection, String urlFile, Map<String, Object> parameters) {
            try {
                if (parameters == null) parameters = new HashMap<>();

                JasperReport jasperReport = (JasperReport) JRLoader.loadObjectFromFile(urlFile);
                JasperReportsContext jasperReportsContext = DefaultJasperReportsContext.getInstance();

                JRPropertiesUtil jrPropertiesUtil = JRPropertiesUtil.getInstance(jasperReportsContext);
                jrPropertiesUtil.setProperty(QueryExecuterFactory.QUERY_EXECUTER_FACTORY_PREFIX + "plsql", "net.sf.jasperreports.engine.query.PlSqlQueryExecuterFactory");
                jrPropertiesUtil.setProperty("net.sf.jasperreports.awt.ignore.missing.font", "true");

                JasperPrint jasperPrint = null;

                if (connection != null && !connection.isClosed()) {
                    jasperPrint = JasperFillManager.fillReport(jasperReport, parameters, connection);
                }

                return JasperExportManager.exportReportToPdf(jasperPrint);
            } catch (Exception e) {
                log.error("### Error en exportReportToPdf: {0}", e);
                throw new RuntimeException(e);
            }
        }

}
