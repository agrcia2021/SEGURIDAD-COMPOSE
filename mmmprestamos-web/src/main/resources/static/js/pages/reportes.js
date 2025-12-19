var puedeVerOtrasEntidades;
var urlApiMantenimiento;
var urlApiParametros;
var idInformeMensual;

$(document).ready(function() {
    console.log("reportes ready....");
    $('[data-bs-toggle="tooltip"]').tooltip();
    $(document).ajaxStop($.unblockUI);
    urlApiMantenimiento =  $('#reporteFiltrosForm #hidUrlMantenimiento').val();
    urlApiParametros =  $('#reporteFiltrosForm #hidUrlParametros').val();

    $("#spinner-div").show();
    validarUsuario();
});

/*************************************************************************/
function validarUsuario() {
    var result;
    var usuarioCodigo = $('#reporteFiltrosForm #hidUsuarioCodigo').val();
    console.log("validarUsuario   usuarioCodigo=" + usuarioCodigo);

    $.ajax({
        type: 'get',
        url: urlApiMantenimiento + "/usuarios/get/byCode/" + usuarioCodigo,
        success: function(response) {
            console.log("resultado=");
            console.log(response);

            if(response.PuedeVerOtrasEntidades == true){
                puedeVerOtrasEntidades = "1";
            }else {
                puedeVerOtrasEntidades = "0";
                //$('#reqFiltrosForm #hidEntidadId').val(response.EntidadesId);
            }
            console.log("puedeVerOtrasEntidades=" + puedeVerOtrasEntidades);
            console.log("usuario validado");

            cargarSelectEntidades(puedeVerOtrasEntidades,  response.EntidadesId );
        },
        complete: function(response) {
            $("#spinner-div").hide();
        },
        error: function(error) {
            console.log("usuario no registrado");
            swal({
                title : "Error",
                text: 'El usuario ' + usuarioCodigo +  ' no se encuentra registrado en el Sistema de Informes de Entidades. Contactar con el Area de Sistemas.',
                type : "error",
                confirmButtonText : "Aceptar"
            }).catch(swal.noop);
            var $btnBuscar = $('#reporteFiltrosForm #btnBuscar');
            $btnBuscar.prop( "disabled", true );
        }
    });

}


/*************************************************************************/
function cargarSelectEntidades(puedeVerOtrasEntidades,  entidadesId ) {
    var $selectEntidadId = $('#reporteFiltrosForm #filEntidad');
    $selectEntidadId.empty();
    $selectEntidadId.append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: urlApiMantenimiento + "/entidades/list/activos",
        success: function(response) {
            response.forEach(function(d, i) {
                if(d.EntidadesId == entidadesId){
                    if(puedeVerOtrasEntidades == "0"){
                        $selectEntidadId.append('<option value="'+d.EntidadesId+'" selected>'+d.RazonSocial+'</option>');
                    }else {
                        $selectEntidadId.append('<option value="'+d.EntidadesId+'">'+d.RazonSocial+'</option>');
                    }

                }else {
                    $selectEntidadId.append('<option value="'+d.EntidadesId+'">'+d.RazonSocial+'</option>');
                }
            });
        }
    });

    if(puedeVerOtrasEntidades == "0"){
        //deshabilitar
        $selectEntidadId.prop( "disabled", true );
    }
}


/***********************************************REPORTE ANUAL**********************************************************/
$("#btnBuscar").click(function() {
        console.log("redireccionando a pagina de reporte....");
        var filEntidad = $("#reporteFiltrosForm #filEntidad").val();
        var filAnio = $("#reporteFiltrosForm #filAnio").val();

        if(filEntidad == "") {
            swal({
                title: "MENSAJE",
                text: "Debe seleccionar una Entidad.",
                type: "warning",
                showCancelButton: false,
                confirmButtonText: "Aceptar"
            });
        }else if(filAnio == "") {
            swal({
                title: "MENSAJE",
                text: "Debe seleccionar un Año.",
                type: "warning",
                showCancelButton: false,
                confirmButtonText: "Aceptar"
            });
        }else {
            var entidadDesc =  $("#reporteFiltrosForm #filEntidad  option:selected").text();
            var url = contextPath + 'reportes/anual/ver' +  '?anio=' + filAnio + '&entidad=' + filEntidad  + '&entidadDesc=' + entidadDesc;;
           window.open(url);
        }
});