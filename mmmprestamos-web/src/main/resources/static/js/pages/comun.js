//CONSTANTES SISTEMA SEGURIDAD - USUARIOS
const CONST_ID_PARAM_TIPO_USUARIO_ADMINISTRATIVO = 2
const CONST_ID_PARAM_TIPO_USUARIO_CLIENTE = 3

const CONST_ID_PAR_TIPO_CLIENTE_CONGREGACION = 5;
const CONST_ID_PAR_TIPO_CLIENTE_PERSONA = 6;

//CONSTANTES SISTEMA PRESTAMOS
const CONST_ID_PAR_FONDO_PRESTAMO_BANCARIO = 2;
const CONST_ID_PAR_FONDO_PRESTAMO_FN = 3;

const CONST_ID_PAR_TIPO_PREST_CONGREGACION = 5;
const CONST_ID_PAR_TIPO_PREST_PERSONAL = 6;

const CONST_ID_PAR_ESTADO_PRESTAMO_NUEVO = 20;
const CONST_ID_PAR_ESTADO_PRESTAMO_EN_PROCESO = 21;
const CONST_ID_PAR_ESTADO_PRESTAMO_FINALIZADO = 22;

const CONST_DESC_ESTADO_PRESTAMO_NUEVO = "NUEVO";
const CONST_DESC_ESTADO_PRESTAMO_EN_PROCESO = "EN PREOCESO";
const CONST_DESC_ESTADO_PRESTAMO_FINALIZADO = "FINALIZADO";

const CONST_ID_PAR_TIPO_MONEDA_SOLES = 14;
const CONST_ID_PAR_TIPO_MONEDA_DOLARES = 15;

const CONST_ID_CRON_ACTIVO = 1;
const CONST_ID_CRON_INACTIVO = 0;

function parseStringDDMMYYYToDate(dateString) {
    // Split the string by the delimiter "/"
  const parts = dateString.split('/');

  // Rearrange the parts to fit the Date constructor (yyyy, mm, dd)
  const day = parseInt(parts[0], 10);   // Extract day
  const month = parseInt(parts[1], 10) - 1;  // Extract month (zero-indexed)
  const year = parseInt(parts[2], 10);  // Extract year

  // Create a new Date object
  return new Date(year, month, day);
}

function isNumeric(value) {
    return !isNaN(value) && typeof value === 'number' && !isNaN(value - parseFloat(value));
}


//************************************ */
const CONST_COD_PAR_TIP_MONEDA = "004";
const CONST_COD_PAR_TIP_DOC_ADJUNTO = "003";

function obtenerNombreMes(numeroMes) {
    const meses = [
        "ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO",
        "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"
    ];

    // Verificar que el numeroMes esté dentro del rango de 1 a 12
    if (numeroMes >= 1 && numeroMes <= 12) {
        return meses[numeroMes - 1];
    } else {
        return "Número de mes inválido"; // En caso de que el número no sea válido
    }
}

function obtenerMesSiguiente(month) {
    const months = [
        "ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO",
        "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"
    ];
    let index = months.indexOf(month);
    let indexNewMonth = (index + 1) % 12;
    //return months[(index + 1) % 12];
    return indexNewMonth + 1;
}
