package org.mmm.prestamos.web.controller.informes;

import lombok.extern.slf4j.Slf4j;

import org.mmm.prestamos.web.controller.GeneralController;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
@Slf4j
public class InformeMensualIngresoController extends GeneralController {

    @GetMapping("/informes/ingresos")
    public String goInformesIngresosPage(Model model)  {
        log.info("GO TO INFORMES INGRESOS PAGE.......");        


        return "informeMensualIngresosEntidad";
    }

    @GetMapping("/informes/ingresos/ver")
    public String verInformesIngresosPage(Model model)  {
        log.info("VERINFORMES INGRESOS PAGE.......");


        return "informeMensualIngresosEntidadVer";
    }
}
