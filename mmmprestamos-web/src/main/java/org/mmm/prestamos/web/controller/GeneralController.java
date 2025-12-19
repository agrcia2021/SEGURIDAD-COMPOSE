package org.mmm.prestamos.web.controller;

import org.mmm.prestamos.web.config.ApplicationProperties;
import org.mmm.prestamos.web.controller.helper.ResponseMessage;
import org.mmm.prestamos.web.util.SecurityUtil;
import org.mmm.prestamos.web.util.ConstantsUtil;
import org.mmm.prestamos.web.util.StringUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ModelAttribute;
import java.util.ArrayList;
import java.util.List;


@Controller
public abstract  class GeneralController {

	@Autowired
	private ApplicationProperties properties;

	protected final Logger log = LoggerFactory.getLogger(GeneralController.class);

	public  String getUrlMicroservicePrestamos() {
		 return properties.getUrlMicroservicePrestamos();
	}


//	public List<AnioBean> obtenerAnios(){
//		int currentYear = Year.now().getValue();
//		List<AnioBean> lstResult = new ArrayList<>();
//		AnioBean year;
//		for(int y= currentYear;  y>=2025; y--) {
//			year = new AnioBean(String.valueOf(y), String.valueOf(y));
//			lstResult.add(year);
//		}
//		return lstResult;
//
//	}
//
//	public List<MesBean> obtenerMeses(){
//		List<MesBean> lstResult = new ArrayList<>();
//		MesBean mes=null;
//		mes = new MesBean("ENERO", "1");
//		lstResult.add(mes);
//		mes = new MesBean("FEBRERO", "2");
//		lstResult.add(mes);
//		mes = new MesBean("MARZO", "3");
//		lstResult.add(mes);
//		mes = new MesBean("ABRIL", "4");
//		lstResult.add(mes);
//		mes = new MesBean("MAYO", "5");
//		lstResult.add(mes);
//		mes = new MesBean("JUNIO", "6");
//		lstResult.add(mes);
//		mes = new MesBean("JULIO", "7");
//		lstResult.add(mes);
//		mes = new MesBean("AGOSTO", "8");
//		lstResult.add(mes);
//		mes = new MesBean("SEPTIEMBRE", "9");
//		lstResult.add(mes);
//		mes = new MesBean("OCTUBRE", "10");
//		lstResult.add(mes);
//		mes = new MesBean("NOVIEMBRE", "11");
//		lstResult.add(mes);
//		mes = new MesBean("DICIEMBRE", "12");
//		lstResult.add(mes);
//
//		return lstResult;
//
//	}

}