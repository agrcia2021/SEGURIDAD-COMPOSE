package org.mmm.prestamos.web.controller.informes;

import lombok.extern.slf4j.Slf4j;
import org.mmm.prestamos.web.config.ApplicationProperties;
import org.mmm.prestamos.web.controller.GeneralController;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import java.time.LocalDate;
import java.time.Year;

@Controller
@Slf4j
public class InformeMensualController extends GeneralController {

    @Autowired
    private ApplicationProperties properties;

    @GetMapping("/informes")
    public String goInformesPage(Model model)  {
        log.info("GO TO INFORMES PAGE.......");
        LocalDate today = LocalDate.now();

//        model.addAttribute("anioList",  super.obtenerAnios());
//        model.addAttribute("mesList",  super.obtenerMeses());
        model.addAttribute("currentYear",  String.valueOf(Year.now().getValue()));
        model.addAttribute("currentMonth", String.valueOf(today.getMonthValue()) );

//        model.addAttribute("urlMantenimiento",  properties.getUrlMicroserviceMantenimieno());
//        model.addAttribute("urlParametros",  properties.getUrlMicroserviceParametros());
//        model.addAttribute("urlInformes",  properties.getUrlMicroserviceInformes());
        return "informes";
    }
}
