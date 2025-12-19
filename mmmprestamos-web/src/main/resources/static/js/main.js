$(document).ready(function() {
	$(document).on('hidden.bs.modal', '.modal', function () {
		$('.modal:visible').length && $(document.body).addClass('modal-open');
	});
});

var contextPath = $("#contextPath").attr("href");

$('body').tooltip({selector: '[rel="tooltip"]'});

var optionsPDFObject = {
	id: 'previewPDF',
	fallbackLink: '<p>El archivo no se puede previsualizar. Clic en descargar para obtenerlo.</p>',
	//forcePDFJS: true,
	//PDFJS_URL: "js/pdfjs/web/viewer.html"
};


//FUNCION PARA CAMBIAR A MAYUSCULAS LOS INPUTS
main.toUpperCaseInputs = function () { 
	$('input[type=text], textarea').val (function () {
	    return this.value.toUpperCase().trim();
	});
}

//FUNCION PARA DAR FORMATO TIPO DD/MM/YYYY A UN OBJETO
main.toFormatDateDDMMYYYY = function(dateFormat) {
	if ($.trim(dateFormat).length > 0) {
		var date = new Date(dateFormat);
		var day = padString(date.getDate());
		var month = padString((date.getMonth() + 1));
		var year = padString(date.getFullYear());
		return day + "/" + month + "/" + year;
	} else {
		return "";
	}
}

//FUNCION PARA DAR FORMATO TIPO DD/MM/YYYY A UN OBJETO
main.toFormatDateYYYYMMDD = function(dateFormat) {
	if ($.trim(dateFormat).length > 0) {
		var date = new Date(dateFormat);
		var day = padString(date.getDate());
		var month = padString((date.getMonth() + 1));
		var year = padString(date.getFullYear());
		return year + "-" + month + "-" + day;
	} else {
		return "";
	}
}

//FUNCION PARA DAR FORMATO TIPO DD/MM/YYYY HHMM A UN OBJETO
main.toFormatDateDDMMYYYYHHMM = function(dateFormat) {
	if ($.trim(dateFormat).length > 0) {
		var date = new Date(dateFormat);
		var day = padString(date.getDate());
		var month = padString((date.getMonth() + 1));
		var year = padString(date.getFullYear());

		var hour = padString(date.getHours());
		var minutes = padString(date.getMinutes());

		return day + "/" + month + "/" + year + ' ' + hour + ":" + minutes;
	} else {
		return "";
	}
}

//FUNCION PARA DAR FORMATO TIPO HH:MM A UN OBJETO
main.toFormatTimeHHMM = function(timeFormat) {
	if ($.trim(timeFormat).length > 0) {
		var date = new Date(timeFormat);
		var hour = padString(date.getHours());
		var minutes = padString(date.getMinutes());
		var seconds = padString(date.getSeconds());
		return hour + ":" + minutes;
	} else {
		return "";
	}
}

//FUNCION PARA DEVOLVER UN MES EN ESPAÑOL DE ACUERDO A SU NUMERO DE MES
main.toMonthNameES = function(monthNumber) {
	var monthName = "";
	switch (monthNumber) {
	case 1:
		monthName = "ENERO";
		break;
	case 2:
		monthName = "FEBRERO";
		break;
	case 3:
		monthName = "MARZO";
		break;
	case 4:
		monthName = "ABRIL";
		break;
	case 5:
		monthName = "MAYO";
		break;
	case 6:
		monthName = "JUNIO";
		break;
	case 7:
		monthName = "JULIO";
		break;
	case 8:
		monthName = "AGOSTO";
		break;
	case 9:
		monthName = "SEPTIEMBRE";
		break;
	case 10:
		monthName = "OCTUBRE";
		break;
	case 11:
		monthName = "NOVIEMBRE";
		break;
	case 12:
		monthName = "DICIEMBRE";
		break;
	default:
		monthName = "";
		break;
	}
	return monthName;
}

// FUNCTION PARA ANTEPONER CERO A NUMEROS MENORES DE 10
function padString(string) {
	string = $.trim(string);
	return (string < 10) ? "0" + string : "" + string;
}

//FUNCION PARA CONVERTIR UN STRING con formato DD/MM/YYYY/ A FECHA CON EL FORMATO YYYY-MM-DD
main.toDateFromString = function(dateString) {
	if ($.trim(dateString).length > 0) {
		var parts = dateString.split("/");
		if (parts.length === 3) {
			var year = parseInt(parts[0], 10);
			var month = parseInt(parts[1], 10) - 1; // Los meses en JavaScript son base 0
			var day = parseInt(parts[2], 10);
			return new Date(year, month, day);
		} else {
			return null; // Formato incorrecto
		}
	} else {
		return null; // Cadena vacía
	}
}

main.toDateFormatedadoFromString = function(dateString) {
	if ($.trim(dateString).length > 0) {
		var parts = dateString.split("/");
		if (parts.length === 3) {
			var year = parseInt(parts[0], 10);
			var month = parseInt(parts[1], 10) - 1; // Los meses en JavaScript son base 0
			var day = parseInt(parts[2], 10);
			const fecha = new Date(year, month, day);
			// Formatear a yyyy-mm-dd
			const yyyy = fecha.getFullYear();
			const mm = String(fecha.getMonth() + 1).padStart(2, '0');
			const dd = String(fecha.getDate()).padStart(2, '0');

			const fechaFormateada = `${yyyy}-${mm}-${dd}`;
			return fechaFormateada;
		} else {
			return null; // Formato incorrecto
		}
	} else {
		return null; // Cadena vacía
	}
}

