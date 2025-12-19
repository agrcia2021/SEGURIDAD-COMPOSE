var urlMain;
var prestamoCodigo;
var estado;
var montoPrestado;
var cuotasPagadas;
var montoPagado;
var saldoRestante;
var tipoReporte;
//********************************
$(document).ready(function(){
    console.log("ready reporteVer..........");
    $("#reporteVerForm #filButtonBuscar").click();
    $.unblockUI();
});

//********************************
$(document).on('click', '#regresarBtn', function() {
    sessionStorage.removeItem("PrestamoCodigo");
    sessionStorage.removeItem("MontoPrestado");
    sessionStorage.removeItem("CuotasPagadas");
    sessionStorage.removeItem("MontoPagado");
    sessionStorage.removeItem("SaldoRestante");
    sessionStorage.removeItem("TipoReporte");
    window.close();
});


function ReportePrestamo(url) {
    console.log("ReportePrestamo url:" + url);
    urlMain = url ;
    this.url = url;
    this.filIdPrestamo = $('#hidIdPrestamo');
    this.filButtonBuscar = $('#filButtonBuscar');
    this.divWell = $('#div-well');
}

ReportePrestamo.prototype.init = function () {
    console.log("ReportePrestamo init..........");
    this.handler();
};

ReportePrestamo.prototype.handler = function () {
    console.log("ReportePrestamo prototype..........");
    var obj = this;
    console.log("obj=");
    console.log(obj);
    var idPrestamo = sessionStorage.getItem("IdPrestamo");
    obj.filButtonBuscar.on('click', function (e) {
        e.preventDefault();
        obj.previsualizar(idPrestamo);
    });

    // obj.filIdPrestamo.on('change', function (e) {
    //     e.preventDefault();
    // });
};

ReportePrestamo.prototype.previsualizar = function (filIdPrestamo) {

    console.log("ReportePrestamo.prototype previsualizar -----------filIdPrestamo : " + filIdPrestamo);
    var obj = this;
    var url = null;

    prestamoCodigo = sessionStorage.getItem("PrestamoCodigo");
    estado = sessionStorage.getItem("EstadoPrestamo");
    montoPrestado = sessionStorage.getItem("MontoPrestado") || 0;
    cuotasPagadas = sessionStorage.getItem("CuotasPagadas") || 0;
    montoPagado = sessionStorage.getItem("MontoPagado") || 0;
    saldoRestante = sessionStorage.getItem("SaldoRestante") || 0;
    tipoReporte = sessionStorage.getItem("TipoReporte");
    //mostrar el gif animado (procesando)
    $.blockUI({ message: '<h1>Cargando...</h1>' });

    if (filIdPrestamo === '' ) {
        obj.divWell.addClass('hide');
        swal({
            title : "ERROR",
            text: 'Error en la Generacion del Reporte. Intente en unos minutos',
            type : "error",
            confirmButtonText : "Aceptar"
        }).catch(swal.noop);
    } else {
        obj.divWell.removeClass('hide');
        if(tipoReporte == "1"){
            //cronograma
            url = encodeURI(obj.url + "reportes/prestamo/generar?prestamoId="+filIdPrestamo + '&tipoReporte=1'
                + '&prestamoCodigo=' + prestamoCodigo
                + '&prestamoEstado=' + estado
                + '&montoPrestado=' + montoPrestado + '&cuotasPagadas=' + cuotasPagadas + '&montoPagado=' + montoPagado
                + '&saldoRestante=' + saldoRestante );
        }else if(tipoReporte == "2"){
            //estado de cuenta
            url = encodeURI(obj.url + "reportes/prestamo/generar?prestamoId="+filIdPrestamo + '&tipoReporte=2'
                + '&prestamoCodigo=' + prestamoCodigo
                + '&prestamoEstado=' + estado
                + '&montoPrestado=' + montoPrestado + '&cuotasPagadas=' + cuotasPagadas + '&montoPagado=' + montoPagado
                + '&saldoRestante=' + saldoRestante );
        }


        PDFObject.embed(
            url,
            "#div-reporte",
            {
                id: 'div-reporte',
                fallbackLink: '<p>El archivo del Informe Mensual no se puede previsualizar. Haga clic en descargar para obtenerlo.</p>',
                height: "900px"
            }
        );
    }
    //ocultar gif animado (procesando)
    setTimeout($.unblockUI, 3000);
};
