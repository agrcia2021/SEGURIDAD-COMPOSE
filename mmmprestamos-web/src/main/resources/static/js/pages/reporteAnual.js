var urlMain;
//*************************************************************
$(document).ready(function(){
    console.log("ready..........");
    $("#reporteAnualForm #filButtonBuscar").click();
    $.unblockUI();
});

//****************************************************************
$(document).on('click', '#regresarBtn', function() {
    window.close();
});


function ReporteAnual(url) {
    console.log("ReporteAnual url:" + url);
    urlMain = url ;
    this.url = url;
    this.filEntidad = $('#hidEntidad');
    this.filEntidadDesc = $('#hidEntidadDesc');
    this.filAnio = $('#hidAnio');
    this.filButtonBuscar = $('#filButtonBuscar');
    this.divWell = $('#div-well');
}

ReporteAnual.prototype.init = function () {
    console.log("ReporteAnual init..........");
    this.handler();
};

ReporteAnual.prototype.handler = function () {
    console.log("ReporteAnual prototype..........");
    var obj = this;
    console.log("obj reporte anual=");
    console.log(obj);
    //$.blockUI({message: '<h1><img src="../img/busy.gif"/>Generando reporte...</h1>'});
    setTimeout($.blockUI({message: '<h1><img src="../img/busy.gif"/>Generando reporte...</h1>'}) , 4000);
    obj.filButtonBuscar.on('click', function (e) {
        e.preventDefault();
        obj.previsualizar(obj.filEntidad.val(), obj.filAnio.val(), obj.filEntidadDesc.val(), );
    });
    //setTimeout($.unblockUI, 2000);
    $.unblockUI;
    $("#spinner-div").hide();

};

ReporteAnual.prototype.previsualizar = function (filEntidad, filAnio, filEntidadDesc) {

    console.log("ReporteAnual.prototype previsualizar -----------filEntidad : " + filEntidad);
    console.log("ReporteAnual.prototype previsualizar -----------filAnio : " + filAnio);
    console.log("ReporteAnual.prototype previsualizar -----------filEntidadDesc : " + filEntidadDesc);
    var obj = this;

    if (filEntidad === '' ) {
        obj.divWell.addClass('hide');
        swal({
            title : "ERROR",
            text: 'Error en la Generacion del Reporte. Intente en unos minutos',
            type : "error",
            confirmButtonText : "Aceptar"
        }).catch(swal.noop);
    } else {
        obj.divWell.removeClass('hide');
        var url = encodeURI(obj.url + "reportes/informes/anual/generar?entidad="+filEntidad + '&anio=' + filAnio  + '&entidadDesc='  + filEntidadDesc ) ;

        PDFObject.embed(
            url,
            "#div-reporte",
            {
                id: 'div-reporte',
                fallbackLink: '<p>El Reporte de Flujo de Efectivo Anual no se puede previsualizar. Haga clic en descargar para obtenerlo.</p>',
                height: "900px"
            }
        );
    }

};
