package org.mmm.prestamos.web.util;

import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Date;

public class StringUtil {

	/**
	 * Metodo que retorna <code>true</code> si el Objecto es null 
	 * @param o Objeto a evaluar
	 * @return True o False
	 */
	public static boolean isEmpty(Object o) {
		return (o == null || "".equals(o));
	}
	
	/**
	 * Metodo que convierte un String 'dd/MM/yyyy' a java.util.Date
	 * @param date Texto a convertir
	 * @return java.util.Date convertido
	 * @throws ParseException Error si no se puede convertir
	 */
	public static Date toFormatDateDDMMYYYY(String date) throws ParseException {
		return new SimpleDateFormat("dd/MM/yyyy").parse(date);
	}
	
	/**
	 * Metodo que convierte un String 'dd-MM-yyyy' a java.util.Date
	 * @param date Texto a convertir
	 * @return java.util.Date convertido
	 * @throws ParseException Error si no se puede convertir
	 */
	public static Date toFormatDateDDMMYYYYDash(String date) throws ParseException {
		return new SimpleDateFormat("dd-MM-yyyy").parse(date);
	}
	
	public static String nombreMes(Integer mes) {
		String ret = "";
		switch (mes) {
		case 1:
			ret = "ENERO";
			break;
		case 2:
			ret = "FEBRERO";
			break;
		case 3:
			ret = "MARZO";
			break;
		case 4:
			ret = "ABRIL";
			break;
		case 5:
			ret = "MAYO";
			break;
		case 6:
			ret = "JUNIO";
			break;
		case 7:
			ret = "JULIO";
			break;
		case 8:
			ret = "AGOSTO";
			break;
		case 9:
			ret = "SEPTIEMBRE";
			break;
		case 10:
			ret = "OCTUBRE";
			break;
		case 11:
			ret = "NOVIEMBRE";
			break;
		case 12:
			ret = "DICIEMBRE";
			break;
		default:
			break;
		}
		return ret;
	}
	
	public static String nombreMoneda(String moneda) {
		String ret = "";
		switch (moneda) {
		case "S":
			ret = "SOLES";
			break;
		case "D":
			ret = "DÓLARES";
			break;
		case "E":
			ret = "EUROS";
			break;
		}
		return ret;
	}
	
	public static String simboloMoneda(String moneda) {
		String ret = "";
		switch (moneda) {
		case "S":
			ret = "S/";
			break;
		case "D":
			ret = "$";
			break;
		case "E":
			ret = "€";
			break;
		}
		return ret;
	}
	
}
