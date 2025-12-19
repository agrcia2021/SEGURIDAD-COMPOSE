var puedeVerOtrasEntidades;
var puedeRegistrar;
var puedeValidar;
var urlApiMantenimiento;
var urlApiParametros;
var urlInformes;
var idInformeMensual;

const CONST_ID_PAR_TIPO_ADJUNTO_INFORME_FIRMADO = 25;

$(document).ready(function() {
    console.log("infomes ready....");
    $('[data-bs-toggle="tooltip"]').tooltip();
    $(document).ajaxStop($.unblockUI);
    urlApiMantenimiento =  $('#informeFiltrosForm #hidUrlMantenimiento').val();
    urlApiParametros =  $('#informeFiltrosForm #hidUrlParametros').val();
    urlInformes =  $('#informeFiltrosForm #hidUrlInformes').val();
    $("#spinner-div").show();
    $('#divLeyenda').hide();
    $('#informeMensualModal').hide();
    $('#informeMensualUpdateModal').hide();
    validarUsuario();
    informeMensualFormSettings(urlInformes, -1);
});


/*****************************FUNCIONES ************************************************/
function informeMensualFormSettings(urlEndpoint, informeId) {
            console.log("informeMensualFormSettings....");
            $("#informeMensualForm").bootstrapValidator({
                feedbackIcons : {
                    valid : 'glyphicon glyphicon-ok',
                    invalid : 'glyphicon glyphicon-remove',
                    validating : 'glyphicon glyphicon-refresh'
                },
                excluded: [':disabled'],
                fields : {
                    'anio' : {
                        validators : {
                            notEmpty : {
                                message : 'El campo Año es obligatorio'
                            }
                        }
                    },
                    'mes' : {
                        validators : {
                            notEmpty : {
                                message : 'El campo Mes es obligatorio'
                            }
                        }
                    },
                    'saldoInicial' : {
                        validators : {
                            notEmpty : {
                                message : 'El campo Saldo Inicial es obligatorio'
                            },
                            stringLength : {
                                max : 12,
                                message : 'El campo Saldo Inicial es m\u00E1ximo 12 caracteres'
                            }
                        }
                    },
                    'observaciones' : {
                        validators : {
                            stringLength : {
                                max : 500,
                                message : 'El campo Observaciones es m\u00E1ximo 500 caracteres'
                            }
                        }
                    }

                }
            }).on('success.form.bv', function(e, data) {
                console.log("validacion de campos ok");
                console.log("informeMensualFormSettings + informeId: " + informeId);
                e.preventDefault();

                var $form = $(e.target);
                main.toUpperCaseInputs();
                console.log("urlEndpoint:"+ urlEndpoint);
                var entidadId = sessionStorage.getItem("usuario.EntidadId");
                var usuarioEntidadId = sessionStorage.getItem("usuario.Id");

                var payload = {
                    "entidadesId": parseInt(entidadId) ,
                    "usuarioEntidadesId":  parseInt(usuarioEntidadId ),
                    "codigo":  "" ,
                    "anio":  parseInt($("#informeMensualForm #anio").val()) ,
                    "mes":  parseInt($("#informeMensualForm #mes").val()) ,
                    "saldoInicial":  parseFloat($("#informeMensualForm #saldoInicial").val() ) ,
                    "observaciones":  $("#informeMensualForm #observaciones").val(),
                    "usuarioCreacion": parseInt($("#informeFiltrosForm #hidUsuarioId").val() )
                }
                console.log("payload: insert....");
                console.log(payload);

                $.ajax({
                    type: $form.attr('method'),
                    beforeSend: function () {
                        $("#informeMensualModal").modal("hide");
                        $.blockUI({message: '<h1><img src="img/busy.gif"/>Grabando...</h1>'});
                    },
                    url: urlEndpoint + "/informeentidades/insert",
                    data: payload,
                    success: function (response) {
                            swal({
                                title: "&Eacute;xito",
                                text: "DATOS REGISTRADOS EXITOSAMENTE",
                                type: "success",
                                timer: 1500,
                                confirmButtonText: "Aceptar"
                            }).catch(swal.noop);
                            //$("#informeMensualModal").modal("hide");

                    }, complete: function(response) {
                        cargarInformesMensualesTable();
                    },
                    error: function(error) {
                        console.log("error al grabar informe");
                        $("#informeMensualModal").modal("show");
                        swal({
                            title: "Error",
                            text: 'Error al grabar Informe. Intente en unos minutos.',
                            type: "error",
                            confirmButtonText: "Aceptar"
                        }).catch(swal.noop);
                    }
                });
            });
}

//**************************************************************************//
$("#informeFiltrosForm #btnBuscar").click(function() {
    console.log("informeFiltrosForm btnBuscar.....")
    buscarInformesMensualesTable();
});


function validarUsuario() {
    var result;
    var usuarioCodigo = $('#informeFiltrosForm #hidUsuarioCodigo').val();
    console.log("validarUsuario   usuarioCodigo=" + usuarioCodigo);
    console.log("urlApiMantenimiento=" + urlApiMantenimiento);

    $.ajax({
        type: 'get',
        url: urlApiMantenimiento + "/usuarios/get/byCode/" + usuarioCodigo,
        success: function(response) {
            console.log("resultado=");
            console.log(response);

            var puedeVerOtrasEntidades;
            var puedeRegistrar;
            var puedeValidar;

            if(response.PuedeVerOtrasEntidades == true){
                puedeVerOtrasEntidades = "1";
            }else {
                puedeVerOtrasEntidades = "0";
                $('#informeFiltrosForm #hidEntidadId').val(response.EntidadesId);
            }

            if(response.PuedeRegistrar == true){
                puedeRegistrar = "1";
            }else {
                puedeRegistrar = "0";
            }

            if(response.PuedeValidar == true){
                puedeValidar = "1";
            }else {
                puedeValidar = "0";
            }

            console.log("puedeValidar=" + puedeValidar);
            console.log("puedeRegistrar=" + puedeRegistrar);
            console.log("puedeVerOtrasEntidades=" + puedeVerOtrasEntidades);


            sessionStorage.setItem("usuario.PuedeVerOtrasEntidades",  puedeVerOtrasEntidades );
            sessionStorage.setItem("usuario.PuedeRegistrar", puedeRegistrar);
            sessionStorage.setItem("usuario.PuedeValidar", puedeValidar );

            sessionStorage.setItem("usuario.EntidadId", response.EntidadesId.toString() );
            sessionStorage.setItem("usuario.Nombres", response.Nombres );
            sessionStorage.setItem("usuario.Id", response.UsuarioEntidadesId.toString() );

            $('#informeFiltrosForm #hidUsuarioPuedeVerOtrasEntidades').val(puedeVerOtrasEntidades);

            console.log("usuario validado");

            cargarSelectEntidades(puedeVerOtrasEntidades,  response.EntidadesId );
            cargarSelectEstadoInformes();
            cargarInformesMensualesTable();

            sessionStorage.setItem("sistema.urlApiMantenimiento", urlApiMantenimiento );
            sessionStorage.setItem("sistema.urlApiParametros", urlApiParametros );
            sessionStorage.setItem("sistema.urlInformes", urlInformes );
                            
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
            //deshabilitar botones y select
            var $btnBuscar = $('#informeFiltrosForm #btnBuscar');
            $btnBuscar.prop( "disabled", true );

            var $btnAgregar = $('#agregarInforme');
            $btnAgregar.hide();

        }
    });

}

function cargarSelectEntidades(puedeVerOtrasEntidades,  entidadesId ) {
    var $selectEntidadId = $('#informeFiltrosForm #filEntidad');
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
                        $selectEntidadId.append('<option value="'+d.EntidadesId+'" selected>'+d.RazonSocial+'</option>');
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


function cargarSelectEstadoInformes() {
    var $selectEstadoInf = $('#informeFiltrosForm #filEstado');
    $selectEstadoInf.empty();
    $selectEstadoInf.append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: urlApiParametros + "/list/get/" + CONST_COD_PAR_ESTADO_INFORME,
        success: function(response) {
            response.forEach(function(d, i) {
                $selectEstadoInf.append('<option value="'+d.ParametroId+'">'+d.Descripcion+'</option>');
            });
        }
    });

}

function cargarInformesMensualesTable() {

    var payload = {
        "anio" :  parseInt($("#informeFiltrosForm #filAnio").val()),
        "mes" : parseInt($("#informeFiltrosForm #filMes").val()),
        "entidadId" : parseInt($("#informeFiltrosForm #filEntidad").val()),
        "estado" : parseInt($("#informeFiltrosForm #filEstado").val())
    }


    var anio;
    var mes;
    var entidadId;
    var estado;

    if($("#informeFiltrosForm #filAnio").val()===""){
        anio = 0;
    }else {
        anio = parseInt($("#informeFiltrosForm #filAnio").val());
    }

    if($("#informeFiltrosForm #filMes").val()===""){
        mes = 0;
    }else {
        mes = parseInt($("#informeFiltrosForm #filMes").val());
    }

    if($("#informeFiltrosForm #filEntidad").val()===""){//pendiente buscar
        entidadId = sessionStorage.getItem("usuario.EntidadId");
    }else {
        entidadId = parseInt($("#informeFiltrosForm #filEntidad").val());
    }
    console.log("entidadID:" + $("#informeFiltrosForm #filEntidad").val());

    if($("#informeFiltrosForm #filEstado").val()===""){
        estado = 0;
        }else {
        estado =  parseInt($("#informeFiltrosForm #filEstado").val());
    }

    var payload2 = {
        anio : anio,
        mes : mes,
        entidadId : entidadId,
        estado : estado
    }

    console.log(payload2);
    $.ajax({
        url :  urlInformes + '/informeentidades/list',
        data:  payload2,
        type: 'post',
        success: function (result) {
            console.log("results for informes table:");
            console.log(result);
            $('#divLeyenda').show();
            var table = $('#informesTable').DataTable({
                oLanguage: {
                    "sSearch": '<span class="input-group-addon"><i class="glyphicon glyphicon-search"></i></span>',
                    "sEmptyTable": "No hay datos que mostrar.",
                    "sProcessing": "Procesando...",
                    "sLengthMenu": "Mostrar _MENU_ registros",
                    "sZeroRecords": "No se encontraron resultados",
                    "sInfo": "Mostrando del _START_ al _END_ de _TOTAL_ registros",
                    "sInfoEmpty":      "Mostrando del 0 al 0 de 0 registros",
                    "sLoadingRecords": "Cargando...",
                    "oPaginate": {
                        "sFirst":    "<<",
                        "sLast":     ">>",
                        "sNext":     ">",
                        "sPrevious": "<"
                    }
                },
                data: result,
                scrollX : true,
                pageLength: 10,
                bDestroy: true,
                bFilter: false,
                bLengthChange: false,
                columns: [
                    { "title" : "N°",
                        "width" : "20px",
                        "data": "entidadNombre",
                        "orderable": false
                    },
                    { "title" : "AÑO", "width" : "60px", "data": "anio", "orderable": false },
                    { "title" : "MES",
                         "width" : "90px",
                         "orderable": false,
                        "data": null,
                        "render" : function (data, type, row) {
                            var mes = obtenerNombreMes(data.mes);
                            return mes;
                        }
                    },
                    { "title" : "ENTIDAD", "width" : "200px", "data": "entidadNombre", "orderable": false },
                    { "title" : "REPRESENTANTE LEGAL", "width" : "200px", "data": "entidadRepresentanteLegal", "orderable": false },
                    { "title" : "SALDO INICIAL S/",
                        "width" : "130px",
                        "data":  null,
                        "orderable": false,
                        "render" : function (data, type, row) {
                            let totalSaldoInicial = parseFloat(data.saldoInicial) ;
                            return  totalSaldoInicial.toFixed(2);
                        }
                    },
                    { "title" : "INGRESOS S/",
                        "width" : "130px",
                        "data": null,
                        "orderable": false ,
                        "render" : function (data, type, row) {
                            let totalIngresos = parseFloat(data.totalIngresosInforme) ;
                            return  totalIngresos.toFixed(2);
                        }
                    },
                    { "title" : "GASTOS S/",
                        "width" : "100px",
                        "data": null,
                        "orderable": false ,
                        "render" : function (data, type, row) {
                            let totalGastos = parseFloat(data.totalGastosInforme) ;
                            return  totalGastos.toFixed(2);
                        }
                    },
                    { "title" : "ESTADO", "width" : "100px", "data": "estadoInforme", "orderable": false },
                    {
                        "title": "SECCIONES",
                        "class": '',
                        "width": "320px",
                        "orderable": false,
                        "data": null,
                        "render" : function (data, type, row) {
                            var estado = data.estadoInforme;
                            var puedeRegistrar = sessionStorage.getItem("usuario.PuedeRegistrar");
                            var puedeValidar = sessionStorage.getItem("usuario.PuedeValidar");

                            if(estado=== CONST_DESC_ESTADO_INFORME_NUEVO){
                                if(puedeRegistrar === "1" && puedeValidar === "1" ) {
                                    return '<button type="button"  title="Ingresos" class="btn btn-primary" onclick="irIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                        +
                                        '&nbsp;' +
                                        '<button type="button"  title="Gastos"  class="btn btn-primary"  onclick="irGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                        '&nbsp;' +
                                        '<button type="button"  title="Documentos" class="btn btn-primary"   onclick="irDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                                }else {
                                    if(puedeRegistrar === "0" && puedeValidar === "0" ) {
                                        return '<button type="button"  title="Ver Ingresos" class="btn btn-primary" onclick="verIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                            +
                                            '&nbsp;' +
                                            '<button type="button"  title="Ver Gastos"  class="btn btn-primary"  onclick="verGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                            '&nbsp;' +
                                            '<button type="button"  title="Ver Documentos" class="btn btn-primary"   onclick="verDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                                    }else {
                                        if(puedeRegistrar === "1"){
                                            return '<button type="button"  title="Ingresos" class="btn btn-primary" onclick="irIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                                +
                                                '&nbsp;' +
                                                '<button type="button"  title="Gastos"  class="btn btn-primary"  onclick="irGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                                '&nbsp;' +
                                                '<button type="button"  title="Documentos" class="btn btn-primary"   onclick="irDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                                        }else if(puedeValidar === "1"){
                                            return '<button type="button"  title="Ver Ingresos" class="btn btn-primary" onclick="verIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                                +
                                                '&nbsp;' +
                                                '<button type="button"  title="Ver Gastos"  class="btn btn-primary"  onclick="verGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                                '&nbsp;' +
                                                '<button type="button"  title="Ver Documentos" class="btn btn-primary"   onclick="verDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                                        }
                                    }
                                }
                            }else if(estado=== CONST_DESC_ESTADO_INFORME_ENVIADO){
                                return '<button type="button"  title="Ver Ingresos" class="btn btn-primary" onclick="verIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                    +
                                    '&nbsp;' +
                                    '<button type="button"  title="Ver Gastos"  class="btn btn-primary"  onclick="verGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                    '&nbsp;' +
                                    '<button type="button"  title="Ver Documentos" class="btn btn-primary"   onclick="verDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                            }else if(estado=== CONST_DESC_ESTADO_INFORME_RECHAZADO){
                                if(puedeRegistrar === "1" && puedeValidar === "1" ) {
                                    return '<button type="button"  title="Ingresos" class="btn btn-primary" onclick="irIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                        +
                                        '&nbsp;' +
                                        '<button type="button"  title="Gastos"  class="btn btn-primary"  onclick="irGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                        '&nbsp;' +
                                        '<button type="button"  title="Documentos" class="btn btn-primary"   onclick="irDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                                }else {
                                    if(puedeRegistrar === "0" && puedeValidar === "0" ) {
                                        return '<button type="button"  title="Ver Ingresos" class="btn btn-primary" onclick="verIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                            +
                                            '&nbsp;' +
                                            '<button type="button"  title="Ver Gastos"  class="btn btn-primary"  onclick="verGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                            '&nbsp;' +
                                            '<button type="button"  title="Ver Documentos" class="btn btn-primary"   onclick="verDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                                    }else {
                                        if(puedeRegistrar === "1"){
                                            return '<button type="button"  title="Ingresos" class="btn btn-primary" onclick="irIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                                +
                                                '&nbsp;' +
                                                '<button type="button"  title="Gastos"  class="btn btn-primary"  onclick="irGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                                '&nbsp;' +
                                                '<button type="button"  title="Documentos" class="btn btn-primary"   onclick="irDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                                        }else if(puedeValidar === "1"){
                                            return '<button type="button"  title="Ver Ingresos" class="btn btn-primary" onclick="verIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                                +
                                                '&nbsp;' +
                                                '<button type="button"  title="Ver Gastos"  class="btn btn-primary"  onclick="verGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                                '&nbsp;' +
                                                '<button type="button"  title="Ver Documentos" class="btn btn-primary"   onclick="verDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                                        }
                                    }
                                }
                            }else if(estado=== CONST_DESC_ESTADO_INFORME_APROBADO){
                                return '<button type="button"  title="Ver Ingresos" class="btn btn-primary" onclick="verIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                    +
                                    '&nbsp;' +
                                    '<button type="button"  title="Ver Gastos"  class="btn btn-primary"  onclick="verGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                    '&nbsp;' +
                                    '<button type="button"  title="Ver Documentos" class="btn btn-primary"   onclick="verDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                            }

                        }
                    },
                    {
                        "title": "ACCIONES",
                        "class": '',
                        "width": "110px",
                        "orderable": false,
                        "data": null,
                        "render" : function (data, type, row) {
                            var estado = data.estadoInforme;
                            var puedeRegistrar = sessionStorage.getItem("usuario.PuedeRegistrar");
                            var puedeValidar = sessionStorage.getItem("usuario.PuedeValidar");

                            if(estado=== CONST_DESC_ESTADO_INFORME_NUEVO){
                                if(puedeRegistrar === "1" && puedeValidar === "1" ) {
                                    return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId + ' \', \'' + data.estadoInforme  + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i></button>'
                                        + '&nbsp;' +
                                        '<button class="btn btn-primary btn-xs"  onclick="enviarInforme(\''+data.informeEntidadesId + ' \', \'' + data.saldoInicial + ' \', \'' +  data. totalIngresosInforme  + ' \', \'' +   data. totalGastosInforme   + ' \', \''   +    data.entidadNombre  +' \', \''  + data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Enviar"><i class="fa fa-paper-plane" aria-hidden="true"></i></button>'
                                        +  '&nbsp;' +
                                        '<button class="btn btn-primary btn-xs" onclick="eliminarInforme(\''+ data.informeEntidadesId +'\', \''+data.anio +  '\', \''  +   data.mes + '\')" data-bs-toggle="tooltip" title="Eliminar"><i class="fas fa-trash"></i></button>'
                                        +  '&nbsp;' +
                                        '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>';

                                } else {
                                    if(puedeRegistrar === "0" && puedeValidar === "0" ) {
                                        return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>';
                                    }else {
                                        if(puedeRegistrar === "1"){
                                            return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId + ' \', \'' + data.estadoInforme  + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i></button>'
                                                + '&nbsp;' +
                                                '<button class="btn btn-primary btn-xs"  onclick="enviarInforme(\''+data.informeEntidadesId + ' \', \'' + data.saldoInicial + ' \', \'' +  data. totalIngresosInforme  + ' \', \'' +   data. totalGastosInforme   + ' \', \''   +    data.entidadNombre  +' \', \''  + data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Enviar"><i class="fa fa-paper-plane" aria-hidden="true"></i></button>'
                                                +  '&nbsp;' +
                                                '<button class="btn btn-primary btn-xs" onclick="eliminarInforme(\''+ data.informeEntidadesId +'\', \''+data.anio +  '\', \''  +   data.mes + '\')" data-bs-toggle="tooltip" title="Eliminar"><i class="fas fa-trash"></i></button>';
                                        }else if(puedeValidar === "1"){
                                            return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>';
                                        }
                                    }
                                }    
                                
                            }else if(estado=== CONST_DESC_ESTADO_INFORME_ENVIADO){
                                if(puedeRegistrar === "1" && puedeValidar === "1" ) {
                                    return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>'
                                        +  '&nbsp;' +
                                        '<button class="btn btn-primary btn-xs"  onclick="validarInforme(\' '+data.informeEntidadesId  + ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Validar Informe"><i class="fa fa-check" aria-hidden="true"></i></button>';
                                }else {
                                    if(puedeRegistrar === "0" && puedeValidar === "0" ) {
                                        return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>';
                                    }else {
                                        if(puedeRegistrar === "1"){
                                            return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>';
                                        }else if(puedeValidar === "1"){
                                            return  '<button class="btn btn-primary btn-xs"  onclick="validarInforme(\' '+data.informeEntidadesId  + ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Validar Informe"><i class="fa fa-check" aria-hidden="true"></i></button>';
                                        }
                                    }
                                }
                            }else if(estado=== CONST_DESC_ESTADO_INFORME_RECHAZADO){
                                if(puedeRegistrar === "1" && puedeValidar === "1" ) {
                                    return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId + ' \', \'' + data.estadoInforme  + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i></button>'
                                        + '&nbsp;' +
                                        '<button class="btn btn-primary btn-xs"  onclick="enviarInforme(\''+data.informeEntidadesId + ' \', \'' + data.saldoInicial + ' \', \'' +  data. totalIngresosInforme  + ' \', \'' +   data. totalGastosInforme   + ' \', \''   +    data.entidadNombre  +' \', \''  + data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Enviar"><i class="fa fa-paper-plane" aria-hidden="true"></i></button>'
                                        +  '&nbsp;' +
                                        '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>'
                                        + '&nbsp;' +
                                        '<button class="btn btn-primary btn-xs"  onclick="verObservaciones(\' '+data.informeEntidadesId  + ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Ver observaciones del Informe"><i class="fa fa-check-double"></i></button>';
                                } else {
                                    if(puedeRegistrar === "0" && puedeValidar === "0" ) {
                                        return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>';
                                    }else {
                                        if(puedeRegistrar === "1"){
                                            return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId + ' \', \'' + data.estadoInforme  + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i></button>'
                                                + '&nbsp;' +
                                                '<button class="btn btn-primary btn-xs"  onclick="verObservaciones(\' '+data.informeEntidadesId  + ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Ver observaciones del Informe"><i class="fa fa-check-double"></i></button>'
                                                + '&nbsp;' +
                                                '<button class="btn btn-primary btn-xs"  onclick="enviarInforme(\''+data.informeEntidadesId + ' \', \'' + data.saldoInicial + ' \', \'' +  data. totalIngresosInforme  + ' \', \'' +   data. totalGastosInforme   + ' \', \''   +    data.entidadNombre  +' \', \''  + data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Enviar"><i class="fa fa-paper-plane" aria-hidden="true"></i></button>';
                                        }else if(puedeValidar === "1"){
                                            return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>'
                                                + '&nbsp;' +
                                                '<button class="btn btn-primary btn-xs"  onclick="verObservaciones(\' '+data.informeEntidadesId  + ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Ver observaciones del Informe"><i class="fa fa-check-double"></i></button>';
                                        }
                                    }
                                }
                            }else {
                                //APROBADO
                                return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>';
                            }

                        }

                    },
                    {
                        "title": "OPCIONES",
                        "class": '',
                        "width": "90px",
                        "orderable": false,
                        "data": null,
                        "render": function (data, type, row) {
                            return '<button class=" btn btn-primary  btn-xs" onclick="verReporteInforme(\''+ data.informeEntidadesId + '\', \''+ data.saldoInicial  +  '\', \''+ data.entidadNombre + '\', \''+ data.entidadRepresentanteLegal +'\', \''+ data.entidadRepLegalNumDoc +  '\', \''+ data.entidadDireccion +'\', \''+ data.entidadRuc +'\', \''+ data.anio +'\', \''+ data.mes +'\')" data-toggle="tooltip" title="Generar Reporte"><i class="fas fa-eye"></i>REPORTE</button>';
                        }
                    }
                ],
                'rowCallback': function (row, data, index)  {
                            if (data.estadoInforme === 'NUEVO') {
                                $('td', row).css('background-color', '#85C5EF');
                            }else if (data.estadoInforme === 'RECHAZADO') {
                                $('td', row).css('background-color', '#E25563');
                            }else if (data.estadoInforme === 'ENVIADO') {
                                $('td', row).css('background-color', '#FCF8E3');
                            }else if (data.estadoInforme === 'APROBADO') {
                                $('td', row).css('background-color', '#DFF0D8');
                            }
                }
            });

            table.on('order.dt search.dt', function () {
                var i = 1;
                table
                    .cells(null, 0, { search: 'applied', order: 'applied' })
                    .every(function (cell) {
                        this.data(i++);
                    });
            })
                .draw();
        }
    });

}


/*********************************************************************************/

function buscarInformesMensualesTable() {
   console.log("buscarInformesMensualesTable");

    var anio;
    var mes;
    var entidadId;
    var estado;

    if($("#informeFiltrosForm #filAnio").val()===""){
        anio = 0;
    }else {
        anio = parseInt($("#informeFiltrosForm #filAnio").val());
    }

    if($("#informeFiltrosForm #filMes").val()===""){
        mes = 0;
    }else {
        mes = parseInt($("#informeFiltrosForm #filMes").val());
    }

    if($("#informeFiltrosForm #filEntidad").val()===""){
        entidadId = 0;
    }else {
        entidadId = parseInt($("#informeFiltrosForm #filEntidad").val());
    }
    console.log("entidadID:" + $("#informeFiltrosForm #filEntidad").val());

    if($("#informeFiltrosForm #filEstado").val()===""){
        estado = 0;
    }else {
        estado =  parseInt($("#informeFiltrosForm #filEstado").val());
    }

    var payload2 = {
        anio : anio,
        mes : mes,
        entidadId : entidadId,
        estado : estado
    }

    console.log(payload2);

    $.ajax({
        url :  urlInformes + '/informeentidades/list',
        data:  payload2,
        type: 'post',
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="img/busy.gif"/>Buscando informes...</h1>' });
        },
        success: function (result) {
            console.log("results for informes table:");
            console.log(result);
            $('#divLeyenda').show();
            var table = $('#informesTable').DataTable({
                oLanguage: {
                    "sSearch": '<span class="input-group-addon"><i class="glyphicon glyphicon-search"></i></span>',
                    "sEmptyTable": "No hay datos que mostrar.",
                    "sProcessing": "Procesando...",
                    "sLengthMenu": "Mostrar _MENU_ registros",
                    "sZeroRecords": "No se encontraron resultados",
                    "sInfo": "Mostrando del _START_ al _END_ de _TOTAL_ registros",
                    "sInfoEmpty":      "Mostrando del 0 al 0 de 0 registros",
                    "sLoadingRecords": "Cargando...",
                    "oPaginate": {
                        "sFirst":    "<<",
                        "sLast":     ">>",
                        "sNext":     ">",
                        "sPrevious": "<"
                    }
                },
                data: result,
                scrollX : true,
                pageLength: 10,
                bDestroy: true,
                bFilter: false,
                bLengthChange: false,
                columns: [
                    { "title" : "N°",
                        "width" : "20px",
                        "data": "entidadNombre",
                        "orderable": false
                    },
                    { "title" : "AÑO", "width" : "60px", "data": "anio", "orderable": false },
                    { "title" : "MES",
                        "width" : "90px",
                        "orderable": false,
                        "data": null,
                        "render" : function (data, type, row) {
                            var mes = obtenerNombreMes(data.mes);
                            return mes;
                        }
                    },
                    { "title" : "ENTIDAD", "width" : "200px", "data": "entidadNombre", "orderable": false },
                    { "title" : "REPRESENTANTE LEGAL", "width" : "200px", "data": "entidadRepresentanteLegal", "orderable": false },
                    { "title" : "SALDO INICIAL S/",
                        "width" : "130px",
                        "data":  null,
                        "orderable": false,
                        "render" : function (data, type, row) {
                            let totalSaldoInicial = parseFloat(data.saldoInicial) ;
                            return  totalSaldoInicial.toFixed(2);
                        }
                    },
                    { "title" : "INGRESOS S/",
                        "width" : "130px",
                        "data": null,
                        "orderable": false ,
                        "render" : function (data, type, row) {
                            let totalIngresos = parseFloat(data.totalIngresosInforme) ;
                            return  totalIngresos.toFixed(2);
                        }
                    },
                    { "title" : "GASTOS S/",
                        "width" : "100px",
                        "data": null,
                        "orderable": false ,
                        "render" : function (data, type, row) {
                            let totalGastos = parseFloat(data.totalGastosInforme) ;
                            return  totalGastos.toFixed(2);
                        }
                    },
                    { "title" : "ESTADO", "width" : "100px", "data": "estadoInforme", "orderable": false },
                    {
                        "title": "SECCIONES",
                        "class": '',
                        "width": "320px",
                        "orderable": false,
                        "data": null,
                        "render" : function (data, type, row) {
                            var estado = data.estadoInforme;
                            var puedeRegistrar = sessionStorage.getItem("usuario.PuedeRegistrar");
                            var puedeValidar = sessionStorage.getItem("usuario.PuedeValidar");

                            if(estado=== CONST_DESC_ESTADO_INFORME_NUEVO){
                                if(puedeRegistrar === "1" && puedeValidar === "1" ) {
                                    return '<button type="button"  title="Ingresos" class="btn btn-primary" onclick="irIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                        +
                                        '&nbsp;' +
                                        '<button type="button"  title="Gastos"  class="btn btn-primary"  onclick="irGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                        '&nbsp;' +
                                        '<button type="button"  title="Documentos" class="btn btn-primary"   onclick="irDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                                }else {
                                    if(puedeRegistrar === "0" && puedeValidar === "0" ) {
                                        return '<button type="button"  title="Ver Ingresos" class="btn btn-primary" onclick="verIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                            +
                                            '&nbsp;' +
                                            '<button type="button"  title="Ver Gastos"  class="btn btn-primary"  onclick="verGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                            '&nbsp;' +
                                            '<button type="button"  title="Ver Documentos" class="btn btn-primary"   onclick="verDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                                    }else {
                                        if(puedeRegistrar === "1"){
                                            return '<button type="button"  title="Ingresos" class="btn btn-primary" onclick="irIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                                +
                                                '&nbsp;' +
                                                '<button type="button"  title="Gastos"  class="btn btn-primary"  onclick="irGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                                '&nbsp;' +
                                                '<button type="button"  title="Documentos" class="btn btn-primary"   onclick="irDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                                        }else if(puedeValidar === "1"){
                                            return '<button type="button"  title="Ver Ingresos" class="btn btn-primary" onclick="verIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                                +
                                                '&nbsp;' +
                                                '<button type="button"  title="Ver Gastos"  class="btn btn-primary"  onclick="verGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                                '&nbsp;' +
                                                '<button type="button"  title="Ver Documentos" class="btn btn-primary"   onclick="verDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                                        }
                                    }
                                }
                            }else if(estado=== CONST_DESC_ESTADO_INFORME_ENVIADO){
                                return '<button type="button"  title="Ver Ingresos" class="btn btn-primary" onclick="verIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                    +
                                    '&nbsp;' +
                                    '<button type="button"  title="Ver Gastos"  class="btn btn-primary"  onclick="verGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                    '&nbsp;' +
                                    '<button type="button"  title="Ver Documentos" class="btn btn-primary"   onclick="verDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                            }else if(estado=== CONST_DESC_ESTADO_INFORME_RECHAZADO){
                                if(puedeRegistrar === "1" && puedeValidar === "1" ) {
                                    return '<button type="button"  title="Ingresos" class="btn btn-primary" onclick="irIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                        +
                                        '&nbsp;' +
                                        '<button type="button"  title="Gastos"  class="btn btn-primary"  onclick="irGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                        '&nbsp;' +
                                        '<button type="button"  title="Documentos" class="btn btn-primary"   onclick="irDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                                }else {
                                    if(puedeRegistrar === "0" && puedeValidar === "0" ) {
                                        return '<button type="button"  title="Ver Ingresos" class="btn btn-primary" onclick="verIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                            +
                                            '&nbsp;' +
                                            '<button type="button"  title="Ver Gastos"  class="btn btn-primary"  onclick="verGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                            '&nbsp;' +
                                            '<button type="button"  title="Ver Documentos" class="btn btn-primary"   onclick="verDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                                    }else {
                                        if(puedeRegistrar === "1"){
                                            return '<button type="button"  title="Ingresos" class="btn btn-primary" onclick="irIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                                +
                                                '&nbsp;' +
                                                '<button type="button"  title="Gastos"  class="btn btn-primary"  onclick="irGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                                '&nbsp;' +
                                                '<button type="button"  title="Documentos" class="btn btn-primary"   onclick="irDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                                        }else if(puedeValidar === "1"){
                                            return '<button type="button"  title="Ver Ingresos" class="btn btn-primary" onclick="verIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                                +
                                                '&nbsp;' +
                                                '<button type="button"  title="Ver Gastos"  class="btn btn-primary"  onclick="verGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                                '&nbsp;' +
                                                '<button type="button"  title="Ver Documentos" class="btn btn-primary"   onclick="verDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                                        }
                                    }
                                }
                            }else if(estado=== CONST_DESC_ESTADO_INFORME_APROBADO){
                                return '<button type="button"  title="Ver Ingresos" class="btn btn-primary" onclick="verIngresos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre + ' \', \'' + data.entidadRepresentanteLegal + ' \', \'' + data.entidadDireccion + ' \', \'' + data.anio + ' \', \'' + data.mes + ' \', \'' + data.saldoInicial +  ' \', \'' + data.estadoInforme + '\')">INGRESOS</button>'
                                    +
                                    '&nbsp;' +
                                    '<button type="button"  title="Ver Gastos"  class="btn btn-primary"  onclick="verGastos(\'' + data.informeEntidadesId + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' + data.saldoInicial + ' \', \'' + data.estadoInforme +  '\')">GASTOS</button>'  +
                                    '&nbsp;' +
                                    '<button type="button"  title="Ver Documentos" class="btn btn-primary"   onclick="verDocumentos(\''+data.informeEntidadesId +' \', \'' +data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion  +' \', \'' +data.anio +' \', \'' +data.mes + ' \', \'' +data.saldoInicial +  ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Documentos">DOCUMENTOS</button>' ;
                            }

                        }
                    },
                    {
                        "title": "ACCIONES",
                        "class": '',
                        "width": "110px",
                        "orderable": false,
                        "data": null,
                        "render" : function (data, type, row) {
                            var estado = data.estadoInforme;
                            var puedeRegistrar = sessionStorage.getItem("usuario.PuedeRegistrar");
                            var puedeValidar = sessionStorage.getItem("usuario.PuedeValidar");

                            if(estado=== CONST_DESC_ESTADO_INFORME_NUEVO){
                                if(puedeRegistrar === "1" && puedeValidar === "1" ) {
                                    return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId + ' \', \'' + data.estadoInforme  + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i></button>'
                                        + '&nbsp;' +
                                        '<button class="btn btn-primary btn-xs"  onclick="enviarInforme(\''+data.informeEntidadesId + ' \', \'' + data.saldoInicial + ' \', \'' +  data. totalIngresosInforme  + ' \', \'' +   data. totalGastosInforme   + ' \', \''   +    data.entidadNombre  +' \', \''  + data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Enviar"><i class="fa fa-paper-plane" aria-hidden="true"></i></button>'
                                        +  '&nbsp;' +
                                        '<button class="btn btn-primary btn-xs" onclick="eliminarInforme(\''+ data.informeEntidadesId +'\', \''+data.anio +  '\', \''  +   data.mes + '\')" data-bs-toggle="tooltip" title="Eliminar"><i class="fas fa-trash"></i></button>'
                                        +  '&nbsp;' +
                                        '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>';

                                } else {
                                    if(puedeRegistrar === "0" && puedeValidar === "0" ) {
                                        return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>';
                                    }else {
                                        if(puedeRegistrar === "1"){
                                            return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId + ' \', \'' + data.estadoInforme  + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i></button>'
                                                + '&nbsp;' +
                                                '<button class="btn btn-primary btn-xs"  onclick="enviarInforme(\''+data.informeEntidadesId + ' \', \'' + data.saldoInicial + ' \', \'' +  data. totalIngresosInforme  + ' \', \'' +   data. totalGastosInforme   + ' \', \''   +    data.entidadNombre  +' \', \''  + data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Enviar"><i class="fa fa-paper-plane" aria-hidden="true"></i></button>'
                                                +  '&nbsp;' +
                                                '<button class="btn btn-primary btn-xs" onclick="eliminarInforme(\''+ data.informeEntidadesId +'\', \''+data.anio +  '\', \''  +   data.mes + '\')" data-bs-toggle="tooltip" title="Eliminar"><i class="fas fa-trash"></i></button>';
                                        }else if(puedeValidar === "1"){
                                            return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>';
                                        }
                                    }
                                }

                            }else if(estado=== CONST_DESC_ESTADO_INFORME_ENVIADO){
                                if(puedeRegistrar === "1" && puedeValidar === "1" ) {
                                    return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>'
                                        +  '&nbsp;' +
                                        '<button class="btn btn-primary btn-xs"  onclick="validarInforme(\' '+data.informeEntidadesId  + ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Validar Informe"><i class="fa fa-check" aria-hidden="true"></i></button>';
                                }else {
                                    if(puedeRegistrar === "0" && puedeValidar === "0" ) {
                                        return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>';
                                    }else {
                                        if(puedeRegistrar === "1"){
                                            return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>';
                                        }else if(puedeValidar === "1"){
                                            return  '<button class="btn btn-primary btn-xs"  onclick="validarInforme(\' '+data.informeEntidadesId  + ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Validar Informe"><i class="fa fa-check" aria-hidden="true"></i></button>';
                                        }
                                    }
                                }
                            }else if(estado=== CONST_DESC_ESTADO_INFORME_RECHAZADO){
                                if(puedeRegistrar === "1" && puedeValidar === "1" ) {
                                    return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId + ' \', \'' + data.estadoInforme  + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i></button>'
                                        + '&nbsp;' +
                                        '<button class="btn btn-primary btn-xs"  onclick="enviarInforme(\''+data.informeEntidadesId + ' \', \'' + data.saldoInicial + ' \', \'' +  data. totalIngresosInforme  + ' \', \'' +   data. totalGastosInforme   + ' \', \''   +    data.entidadNombre  +' \', \''  + data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Enviar"><i class="fa fa-paper-plane" aria-hidden="true"></i></button>'
                                        +  '&nbsp;' +
                                        '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>'
                                        + '&nbsp;' +
                                        '<button class="btn btn-primary btn-xs"  onclick="verObservaciones(\' '+data.informeEntidadesId  + ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Ver observaciones del Informe"><i class="fa fa-check-double"></i></button>';
                                } else {
                                    if(puedeRegistrar === "0" && puedeValidar === "0" ) {
                                        return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>';
                                    }else {
                                        if(puedeRegistrar === "1"){
                                            return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId + ' \', \'' + data.estadoInforme  + ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i></button>'
                                                + '&nbsp;' +
                                                '<button class="btn btn-primary btn-xs"  onclick="verObservaciones(\' '+data.informeEntidadesId  + ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Ver observaciones del Informe"><i class="fa fa-check-double"></i></button>'
                                                + '&nbsp;' +
                                                '<button class="btn btn-primary btn-xs"  onclick="enviarInforme(\''+data.informeEntidadesId + ' \', \'' + data.saldoInicial + ' \', \'' +  data. totalIngresosInforme  + ' \', \'' +   data. totalGastosInforme   + ' \', \''   +    data.entidadNombre  +' \', \''  + data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Enviar"><i class="fa fa-paper-plane" aria-hidden="true"></i></button>';
                                        }else if(puedeValidar === "1"){
                                            return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>'
                                                + '&nbsp;' +
                                                '<button class="btn btn-primary btn-xs"  onclick="verObservaciones(\' '+data.informeEntidadesId  + ' \', \'' + data.estadoInforme +  '\')" data-bs-toggle="tooltip" title="Ver observaciones del Informe"><i class="fa fa-check-double"></i></button>';
                                        }
                                    }
                                }
                            }else {
                                //APROBADO
                                return '<button class="btn btn-primary btn-xs"  onclick="editarInforme(\''+data.informeEntidadesId   + ' \', \'' + data.estadoInforme  +      ' \', \'' + data.entidadNombre +' \', \'' +data.entidadRepresentanteLegal   +' \', \'' +data.entidadDireccion   +  ' \', \''+data.entidadRuc +'\')" data-bs-toggle="tooltip" title="Ver Informe"><i class="fa fa-eye-slash"></i></button>';
                            }

                        }

                    },
                    {
                        "title": "OPCIONES",
                        "class": '',
                        "width": "90px",
                        "orderable": false,
                        "data": null,
                        "render": function (data, type, row) {
                            return '<button class=" btn btn-primary  btn-xs" onclick="verReporteInforme(\''+ data.informeEntidadesId + '\', \''+ data.saldoInicial  +  '\', \''+ data.entidadNombre + '\', \''+ data.entidadRepresentanteLegal +'\', \''+ data.entidadRepLegalNumDoc +  '\', \''+ data.entidadDireccion +'\', \''+ data.entidadRuc +'\', \''+ data.anio +'\', \''+ data.mes +'\')" data-toggle="tooltip" title="Generar Reporte"><i class="fas fa-eye"></i>REPORTE</button>';
                        }
                    }
                ],
                'rowCallback': function (row, data, index)  {
                    if (data.estadoInforme === 'NUEVO') {
                        $('td', row).css('background-color', '#85C5EF');
                    }else if (data.estadoInforme === 'RECHAZADO') {
                        $('td', row).css('background-color', '#E25563');
                    }else if (data.estadoInforme === 'ENVIADO') {
                        $('td', row).css('background-color', '#FCF8E3');
                    }else if (data.estadoInforme === 'APROBADO') {
                        $('td', row).css('background-color', '#DFF0D8');
                    }
                }
            });

            table.on('order.dt search.dt', function () {
                var i = 1;
                table
                    .cells(null, 0, { search: 'applied', order: 'applied' })
                    .every(function (cell) {
                        this.data(i++);
                    });
            })
                .draw();
        }
    });

}

//***********************************************************************************************

$("#agregarInforme").click(function() {
    console.log("agregarInforme ....");
    var puedeRegistrar = sessionStorage.getItem("usuario.PuedeRegistrar");

    if(puedeRegistrar === "1"){
        var modal = new bootstrap.Modal(document.getElementById('informeMensualModal'));
        modal.show();
        $("#informeMensualModalTitle").text("AGREGAR INFORME");
        $('#informeMensualForm').bootstrapValidator("resetForm",true);
        cargarDatosEntidad();
        setearSaldoInicialAnioMes();
    }else {
        swal({
            title : "Error",
            text: 'Usted NO tiene Permiso para registrar Informes.',
            type : "error",
            confirmButtonText : "Aceptar"
        }).catch(swal.noop);
    }
});
/****************************************************************************************************************************/
function setearSaldoInicialAnioMes() {
    var oTable = $('#informesTable').DataTable();
    var info = oTable.page.info();
    var totalItems = info.recordsTotal;
    console.log("totalItems tabla=" + totalItems);
    $('#informeMensualForm #anio').prop("disabled", true);
    $('#informeMensualForm #mes').prop("disabled", true);

    var anioActual = $('#informeFiltrosForm #hidCurrentYear').val();
    var mesActual = $('#informeFiltrosForm #hidCurrentMonth').val();

    if (totalItems == 0) {
        // Set default year and month if informesTable is empty
        $('#informeMensualForm #saldoInicial').prop("disabled", false);

        if(  anioActual===  CONST_COD_ANIO_INICIAL_REG_INFORMES
            && mesActual === CONST_COD_MES_INICIAL_REG_INFORMES
        ) {
            $('#informeMensualForm #anio').val(CONST_COD_ANIO_INICIAL_REG_INFORMES);
            $('#informeMensualForm #mes').val(CONST_COD_MES_INICIAL_REG_INFORMES);//ENERO

        }else {
            $('#informeMensualForm #anio').prop("disabled", false);
            $('#informeMensualForm #mes').prop("disabled", false);

            //select año
            var $selectAnio = $('#informeMensualForm #anio');
            $selectAnio.empty();
            $selectAnio.append('<option value="">- SELECCIONAR -</option>');
            if(  anioActual===  CONST_COD_ANIO_INICIAL_REG_INFORMES ) {
                $selectAnio.append('<option selected value="'+ anioActual +'">'+ anioActual +'</option>');
                $('#informeMensualForm #anio').prop("disabled", true);
            }else {
                $selectAnio.append('<option value="'+ CONST_COD_ANIO_INICIAL_REG_INFORMES +'">'+ CONST_COD_ANIO_INICIAL_REG_INFORMES +'</option>');
                $selectAnio.append('<option value="'+ anioActual +'">'+ anioActual +'</option>');
            }

            //select mes
            var $selectMes = $('#informeMensualForm #mes');
            $selectMes.empty();
            $selectMes.append('<option value="">- SELECCIONAR -</option>');

            if(  mesActual===  CONST_COD_MES_INICIAL_REG_INFORMES ) {
                $selectMes.append('<option selected value="'+ mesActual +'">'+ obtenerNombreMes(mesActual) +'</option>');
                $('#informeMensualForm #mes').prop("disabled", true);
            }else {
                $selectMes.append('<option value="'+ CONST_COD_MES_INICIAL_REG_INFORMES +'">'+ obtenerNombreMes(CONST_COD_MES_INICIAL_REG_INFORMES) +'</option>');
                $selectMes.append('<option value="'+ mesActual +'">'+ obtenerNombreMes(mesActual) +'</option>');
            }
        }
    } else if (totalItems > 0) {
        //listado de mas de 1 item
        $('#informeMensualForm #saldoInicial').prop("disabled", true);

        var lastRow = oTable.row(0).data();
        console.log("lastRow:");
        console.log(lastRow);

        // Get the data from the last row cells year and month (assuming they exist at index 0 and 1)
        var lastYear = lastRow.anio;
        var lastMonth = lastRow.mes;
        var estado = lastRow.estadoInforme;

        console.log("lastYear:" + lastYear);
        console.log("lastMonth:" + lastMonth);

        if(estado == CONST_DESC_ESTADO_INFORME_APROBADO ){

               //aprobado
                var newSaldo  =  parseFloat(lastRow.saldoInicial) + parseFloat(lastRow.totalIngresosInforme) - parseFloat(lastRow.totalGastosInforme) ;
                // Set the new month based on the last month
                newMonth = "";
                if (lastMonth === "DICIEMBRE") {
                    newYear = parseInt(lastYear) + 1;
                    newMonth = "1";
                } else {
                    newMonth = "" + obtenerMesSiguiente( obtenerNombreMes (lastMonth) );
                    newYear = lastYear;
                }

               $('#informeMensualForm #saldoInicial').val(newSaldo.toFixed(2));
                $('#informeMensualForm #anio').val(newYear);
                $('#informeMensualForm #mes').val(newMonth);

            //valida que mes a registrar no sea mayor a mes actual
            var anioSelected = $('#informeMensualForm #anio').val().toString();
            var mesSelected = $('#informeMensualForm #mes').val().toString();

            var fechaSelected = parseInt(anioSelected + mesSelected);
            var fechaActual =  parseInt( anioActual +  mesActual );

            if(fechaSelected >fechaActual){
                $("#informeMensualModal").modal("hide");
                swal({
                    title: "Error",
                    text: 'El  Informe  a registrar del Año ' + newYear + ' y mes '+ obtenerNombreMes(newMonth) +  '  es mayor al Año y Mes actual. ',
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
            }


        }else {
            // no aprobado
            $("#informeMensualModal").modal("hide");
            swal({
                title: "Error",
                text: 'El  Informe  del Año ' + lastYear + ' y mes '+ obtenerNombreMes(lastMonth) +  ' tiene que estar APROBADO antes de poder agregar un nuevo Informe. ',
                type: "error",
                confirmButtonText: "Aceptar"
            }).catch(swal.noop);
        }

    } //end if
}
/**************************************************************************************************************************/
function cargarDatosEntidad() {
    var entidadesId = sessionStorage.getItem("usuario.EntidadId");
    console.log("cargarDatosEntidad -entidadesId: " + entidadesId);

    $.ajax({
        type: 'get',
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="img/busy.gif"/>Cargando...</h1>' });
        },
        url: urlApiMantenimiento + "/entidades/get/" + entidadesId,
        success: function (response) {
            var datos = response.data;
            $('#informeMensualForm #ruc').val(datos.Ruc);
            $('#informeMensualForm #entidad').val(datos.RazonSocial);
            $('#informeMensualForm #repLegalNombres').val(datos.ResponsableLegalNombres);
            $('#informeMensualForm #direccion').val(datos.Direccion);
        }
    });
}

function eliminarInforme(informeId, anio, mes) {
       console.log("eliminarInforme informeId:" + informeId);
      var nombreMes = obtenerNombreMes(mes);
       swal({
           title: "Eliminar",
           text: '¿Est\u00E1 seguro de eliminar el Informe del Año '+ anio + ' y Mes '+ nombreMes + ' ?',
           type: "question",
           showCancelButton: true,
           confirmButtonColor: "#dd6b55",
           confirmButtonText: "Si",
           cancelButtonText: "No"
       }).then(
           function (isConfirm) {
               if (isConfirm) {
                   $.ajax({
                       type : 'post',
                       url : urlInformes + '/informeen/tidadesdelete/' + informeId ,
                       data :  {
                           "usuarioEliminacion" : $("#informeFiltrosForm #hidUsuarioId").val()
                       },
                       success : function(response) {
                               swal({
                                   title : "&Eacute;xito",
                                   text: 'Informe Eliminado',
                                   type : "success",
                                   timer : 1500,
                                   confirmButtonText : "Aceptar"
                               }).catch(swal.noop);
                               cargarInformesMensualesTable();
                       },
                       error: function (error) {
                           swal({
                               title : "Error",
                               text: 'Error al eliminar Informe. Intente en unos minutos.',
                               type : "error",
                               confirmButtonText : "Aceptar"
                           }).catch(swal.noop);
                       }
                   });
               }
           }
       ).catch(swal.noop);
}
/****************************************************************************************************/


function validarInforme(informeId, estadoInforme) {
    console.log("validarInforme....")
    var modal = new bootstrap.Modal(document.getElementById('informeMensualValidacionModal'));
    modal.show();
    $("#informeMensualValidacionModalTitle").text("AREA DE TESORERIA NACIONAL - CIERRE FINAL");

    $("#informeMensualValidacionForm #hidInformeId").val(informeId);
    $("#informeMensualValidacionForm #hidInformeEstado").val(estadoInforme);
    var  codigousuario = $("#informeMensualValidacionForm #hidUsuarioCodigo").val();
    $("#informeMensualValidacionForm #usuarioTesoreria").val(codigousuario);

    if (estadoInforme === CONST_DESC_ESTADO_INFORME_ENVIADO) {
        cargarSelectEstadoValidacion();
        informeMensualValidacionFormSettings(informeId, estadoInforme);
        $('#informeMensualValidacionForm').bootstrapValidator("resetForm",true);
    } else if (estadoInforme === CONST_DESC_ESTADO_INFORME_RECHAZADO) {
        $('#informeMensualValidacionForm #btnAceptar').prop( "disabled", true );
    }
}

/*********************************************************************************************************************************/
function verObservaciones(informeId, estadoInforme) {
    console.log("verObservaciones....")

    var puedeRegistrar = sessionStorage.getItem("usuario.PuedeRegistrar");
    var puedeValidar = sessionStorage.getItem("usuario.PuedeValidar");


    $.ajax({
        type : 'get',
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="img/busy.gif"/>Cargando...</h1>' });
        },
        url : urlInformes + '/informeentidades/get/' + informeId ,
        success : function(response) {
            console.log(response);
            var modal = new bootstrap.Modal(document.getElementById('informeMensualValidacionModal'));
            modal.show();
            $("#informeMensualValidacionModalTitle").text("AREA DE TESORERIA NACIONAL - CIERRE FINAL");

            $("#informeMensualValidacionForm #hidInformeId").val(informeId);
            $("#informeMensualValidacionForm #hidInformeEstado").val(estadoInforme);
            var  codigousuario = $("#informeMensualValidacionForm #hidUsuarioCodigo").val();
            $("#informeMensualValidacionForm #usuarioTesoreria").val(codigousuario);
            var datos = response;

            if (estadoInforme === CONST_DESC_ESTADO_INFORME_RECHAZADO) {
                var obj = eval(response);
                console.log("obj:");
                console.log(obj);
                $("#informeMensualValidacionForm #observaciones").val(obj.observacionesEstado);
                cargarSelectEstadoValidacionUpdate(CONST_ID_PARAM_ESTADO_INFORME_RECHAZADO);
                console.log("rechazadio puede registrar:" + puedeRegistrar);
                console.log("rechazado puede puedeValidar:" + puedeValidar);
                if(puedeRegistrar === "1" && puedeValidar === "1" ) {
                    //puede validar
                    informeMensualValidacionFormSettings(informeId, estadoInforme);
                    //$('#informeMensualValidacionForm').bootstrapValidator("resetForm",true);
                    $("#informeMensualValidacionForm #observaciones").prop( "disabled", false );
                }else {
                    if(puedeRegistrar === "1") {
                        $("#informeMensualValidacionForm #observaciones").prop( "disabled", true );
                        $('#informeMensualValidacionForm #btnAceptar').prop( "disabled", true );
                        $("#informeMensualValidacionForm #estadoInforme").prop( "disabled", true );
                        $('#informeMensualValidacionForm #usuarioTesoreria').remove();
                        $('#informeMensualValidacionForm #lblTesoreria').remove();
                        $('#informeMensualValidacionForm #btnCancelar').html("CERRAR");

                    }else  if(puedeValidar === "1") {
                        informeMensualValidacionFormSettings(informeId, estadoInforme);
                        //$('#informeMensualValidacionForm').bootstrapValidator("resetForm",true);
                        $("#informeMensualValidacionForm #observaciones").prop( "disabled", false );
                    }
                }


            }
        },
        error: function (error) {
            swal({
                title : "Error",
                text: 'Error al ver observaciones. Intente en unos minutos.',
                type : "error",
                confirmButtonText : "Aceptar"
            }).catch(swal.noop);
        }
    });


}
/************************************************************************************************************************/
function cargarSelectEstadoValidacionUpdate(idEstado) {
    var $selectEstadoInf = $('#informeMensualValidacionForm #estadoInforme');
    $selectEstadoInf.empty();
    $selectEstadoInf.append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: urlApiParametros + "/list/get/" + CONST_COD_PAR_ESTADO_INFORME,
        success: function(response) {
            response.forEach(function(d, i) {
                if(d.Descripcion === CONST_DESC_ESTADO_INFORME_APROBADO
                    ||  d.Descripcion === CONST_DESC_ESTADO_INFORME_RECHAZADO
                ){
                    if( d.ParametroId === idEstado ) {
                        $selectEstadoInf.append('<option selected  value="'+d.ParametroId+'">'+d.Descripcion+'</option>');
                    }else {
                        $selectEstadoInf.append('<option value="'+d.ParametroId+'">'+d.Descripcion+'</option>');
                    }

                }
            });
        }
    });

}

/*******************************************************************/
function informeMensualValidacionFormSettings(informeId, estadoInforme) {
    console.log("informeMensualValidacionFormSettings....");
    $("#informeMensualValidacionForm").bootstrapValidator({
        feedbackIcons : {
            valid : 'glyphicon glyphicon-ok',
            invalid : 'glyphicon glyphicon-remove',
            validating : 'glyphicon glyphicon-refresh'
        },
        fields : {
            'estadoInforme' : {
                validators : {
                    notEmpty : {
                        message : 'El campo Estado es obligatorio'
                    }
                }
            }
        }
    }).on('success.form.bv', function(e, data) {
        aca me quede

       var  estado = $("#informeMensualValidacionForm #estadoInforme").val();
       var grabar = 1;
       if ( parseInt(estado)===CONST_ID_PARAM_ESTADO_INFORME_RECHAZADO) {
           var observaciones = $("#informeMensualValidacionForm #observaciones").val();
           if(observaciones ==="") {
               grabar = 0;
               swal({
                   title: "Error",
                   text: "El Campo Observaciones es obligatorio.",
                   type: "error",
                   confirmButtonText: "Aceptar"
               }).catch(swal.noop);
           }
       }

       if (grabar == 1) {
           var payload = {
               "parametroIdEstadoInformeId": parseInt($("#informeMensualValidacionForm #estadoInforme").val()) ,
               "observacionesEstado":  $("#informeMensualValidacionForm #observaciones").val(),
               "usuarioModificacion": parseInt($("#informeMensualValidacionForm #hidUsuarioId").val() )
           }
           console.log("payload: validar informe....");
           console.log(payload);

           $.ajax({
               type: $form.attr('method'),
               beforeSend: function () {
                   $("#informeMensualValidacionModal").modal("hide");
                   $.blockUI({message: '<h1><img src="img/busy.gif"/>Grabando...</h1>'});
               },
               url: urlInformes + "/informeentidades/update/" +  informeId,
               data: payload,
               success: function (response) {
                   swal({
                       title: "&Eacute;xito",
                       text: "DATOS REGISTRADOS EXITOSAMENTE",
                       type: "success",
                       timer: 1500,
                       confirmButtonText: "Aceptar"
                   }).catch(swal.noop);
                   cargarInformesMensualesTable();
               },
               error: function(error) {
                   console.log("error al grabar informe");
                   $("#informeMensualValidacionModal").modal("show");
                   swal({
                       title: "Error",
                       text: 'Error al grabar datos del Informe. Intente en unos minutos.',
                       type: "error",
                       confirmButtonText: "Aceptar"
                   }).catch(swal.noop);
               }
           }); //end ajax
       } //end if

    }); //end on
}



/*************************************************************************************/
function cargarSelectEstadoValidacion() {
    var $selectEstadoInf = $('#informeMensualValidacionForm #estadoInforme');
    $selectEstadoInf.empty();
    $selectEstadoInf.append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="img/busy.gif"/>Cargando...</h1>' });
        },
        url: urlApiParametros + "/list/get/" + CONST_COD_PAR_ESTADO_INFORME,
        success: function(response) {
            response.forEach(function(d, i) {
                if(d.Descripcion === CONST_DESC_ESTADO_INFORME_APROBADO
                  ||  d.Descripcion === CONST_DESC_ESTADO_INFORME_RECHAZADO
                ){
                    $selectEstadoInf.append('<option value="'+d.ParametroId+'">'+d.Descripcion+'</option>');
                }
            });
        }
    });

}
/****************************************************************************************************/
function editarInforme(informeId, estadoInforme, entidadNombre, repLegal, direccion, ruc) {
     $.ajax({
         type : 'get',
         url : urlInformes + '/informeentidades/get/' + informeId ,
         success : function(response) {
             var modal = new bootstrap.Modal(document.getElementById('informeMensualUpdateModal'));
             modal.show();
             var datos = response;
             $('#informeMensualUpdateForm #ruc').val(ruc);
             $('#informeMensualUpdateForm #entidad').val(entidadNombre);
             $('#informeMensualUpdateForm #repLegalNombres').val(repLegal);
             $('#informeMensualUpdateForm #direccion').val(direccion);
             //
             console.log("mes:" + datos.mes);
             $('#informeMensualUpdateForm #anio').val(datos.anio);
             $('#informeMensualUpdateForm #mes').val(datos.mes);
             $('#informeMensualUpdateForm #saldoInicial').val(datos.saldoInicial);
             $('#informeMensualUpdateForm #observaciones').val(datos.observaciones);
             idInformeMensual = datos.informeEntidadesId;
             estadoInforme = $.trim(estadoInforme);
             if(estadoInforme===CONST_DESC_ESTADO_INFORME_NUEVO
               || estadoInforme===CONST_DESC_ESTADO_INFORME_RECHAZADO
             ) {
                 $("#informeMensualUpdateModalTitle").text("EDITAR INFORME");
                 //mes inicial - pendiente
                 if (datos.mes == "1"  ) {
                     $('#informeMensualUpdateForm #saldoInicial').prop("disabled", false);
                 }else {
                     $('#informeMensualUpdateForm #saldoInicial').prop("disabled", true);
                 }
             }else if(estadoInforme===CONST_DESC_ESTADO_INFORME_ENVIADO
                 || estadoInforme===CONST_DESC_ESTADO_INFORME_APROBADO
             ) {
                 $("#informeMensualUpdateModalTitle").text("VER INFORME");
                 $('#informeMensualUpdateForm #observaciones').prop("disabled", true);
                 $('#informeMensualUpdateForm #saldoInicial').prop("disabled", true);
                 $('#informeMensualUpdateForm #btnGrabar').prop("disabled", true);


             }


         },
         error: function (error) {
             swal({
                 title : "Error",
                 text: 'Error al editar Informe. Intente en unos minutos.',
                 type : "error",
                 confirmButtonText : "Aceptar"
             }).catch(swal.noop);
         }
     });

}

function enviarInforme(informeId, saldoInicial, totalIngresosInforme, totalGastosInforme, entidadNombre,  repLegal, direccion, ruc) {
    
    var payload = {
        informeEntidadesId :informeId        
     };
    console.log("payload:");
    console.log(payload);
    var existeDJ = 0;
    var existeIF = 0;
    $.ajax({
        type: 'post',
         beforeSend: function(){            
            $.blockUI({ message: '<h1><img src="img/busy.gif"/>Enviando...</h1>' });
        },
        url :  urlInformes + '/informedocumentos/list/byInformeId',
        data: payload,
        success: function(response) {
            response.forEach(function(d, i) {
                if(d.parametroIdTipoAdjuntoId == CONST_ID_PAR_TIPO_ADJUNTO_DJ_INFORME){
                    existeDJ = 1;                    
                }
                if(d.parametroIdTipoAdjuntoId == CONST_ID_PAR_TIPO_ADJUNTO_INFORME_FIRMADO){
                    existeIF = 1;
                }

            });

            if(existeDJ===1 && existeIF === 1){
                callEnviarInforme(informeId, saldoInicial, totalIngresosInforme, totalGastosInforme);
            }else {
                swal({
                    title: "ERROR",
                    text: "No se puede enviar el Informe Mensual porque no se registr\u00f3 Declaraci\u00f3n Jurada e Informe Firmado",
                    type: "error",
                    timer: 4000,
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
            }                                                
        },
        error: function(error) {
            swal({
                title: "Error",
                text: 'Error al enviar Informe, intente en unos minutos. ',
                type: "error",
                confirmButtonText: "Aceptar"
            }).catch(swal.noop);
            console.log(error);
        }
    });
    //fin ajax
}

function callEnviarInforme(idInforme, saldoInicial, totalIngresosInforme, totalGastosInforme,){
    var payload = {
        "parametroIdEstadoInformeId":  CONST_ID_PARAM_ESTADO_INFORME_ENVIADO,
         "totalIngresosInforme": parseFloat(totalIngresosInforme) + parseFloat(saldoInicial) ,
        "totalGastosInforme": parseFloat(totalGastosInforme),
        "usuarioModificacion": parseInt($("#informeFiltrosForm #hidUsuarioId").val() )
    };
    console.log("payload enviar informe");
    console.log(payload);

    $.ajax({
        type: 'post',        
        url :  urlInformes + '/informeentidades/update/' + idInforme,
        data: payload,
        success: function(response) {            
                swal({
                    title: "&Eacute;xito",
                    text: "SE ENVIO EL INFORME EXITOSAMENTE",
                    type: "success",
                    timer: 1500,
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);                
                cargarInformesMensualesTable();  // Asegúrate de tener una función para recargar la tabla                                                                              
        },
        error: function(error) {
            swal({
                title: "Error",
                text: 'Error al enviar informe mensual, intente en unos minutos. ',
                type: "error",
                confirmButtonText: "Aceptar"
            }).catch(swal.noop);
            console.log(error);
        }
    });
    //fin ajax
}

 //ACTUALIZAR INFORME MENSUAL
 $('#informeMensualUpdateForm').validator().on('submit', function (e) {
    console.log("clic grabar update informe mensual.......");

    if (e.isDefaultPrevented()) {
        console.log("error de validacion.......");
        swal({
            title: "Error",
            text: "El Formulario presenta errores de validación, favor de verificar.",
            type: "error",
            confirmButtonText: "Aceptar"
        }).catch(swal.noop);

    } else {
        console.log("informeMensualUpdateForm validacion ok..");
        e.preventDefault();
        var $form = $(e.target);
        main.toUpperCaseInputs();

        var isDisabledSI = $("#informeMensualUpdateForm #saldoInicial").prop('disabled');
        var payload = null;
        if(isDisabledSI==true){
            payload = {
                "informeEntidadesId": idInformeMensual,
                "observaciones": $("#informeMensualUpdateForm #observaciones").val(),  // Obtiene el valor del campo observaciones
                "usuarioModificacion": parseInt($("#informeFiltrosForm #hidUsuarioId").val() )
            };
        }else {
            payload = {
                "informeEntidadesId": idInformeMensual,
                "observaciones": $("#informeMensualUpdateForm #observaciones").val(),  // Obtiene el valor del campo observaciones
                "saldoInicial" :  parseFloat($("#informeMensualUpdateForm #saldoInicial").val() ) ,
                "usuarioModificacion": parseInt($("#informeFiltrosForm #hidUsuarioId").val() )
            };
        }


        console.log("payload:");
        console.log(payload);

        $.ajax({
            type: $form.attr('method'),
            beforeSend: function(){
                console.log("beforeSend UPDATE INFORME MENSUAL");
                $("#informeMensualUpdateModal").modal("hide");
                $.blockUI({ message: '<h1><img src="img/busy.gif"/>Grabando...</h1>' });
            },
            url :  urlInformes + '/informeentidades/update/' + idInformeMensual,
            data: payload,
            success: function(response) {
                
                    swal({
                        title: "&Eacute;xito",
                        text: "DATOS REGISTRADOS EXITOSAMENTE",
                        type: "success",
                        timer: 1500,
                        confirmButtonText: "Aceptar"
                    }).catch(swal.noop);

                    //$("#informeMensualUpdateModal").modal("hide");  // Cierra el modal después de la actualización
                    cargarInformesMensualesTable();  // Asegúrate de tener una función para recargar la tabla                                                                              
            },
            error: function(error) {
                $("#informeMensualUpdateModal").modal("show");
                swal({
                    title: "Error",
                    text: 'Error al actualizar, intente en unos minutos. ',
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
                console.log(error);
            }
        });
        //fin ajax

    }//fin if
});

function irIngresos(informeEntidadesId, entidadNombre, entidadRepresentanteLegal, entidadDireccion, anio, mes, saldoInicial, estadoInforme){
    sessionStorage.setItem("entidad.informeMensualId", informeEntidadesId );
    sessionStorage.setItem("entidad.nombre", entidadNombre );
    sessionStorage.setItem("entidad.repLegal", entidadRepresentanteLegal );
    sessionStorage.setItem("entidad.direccion", entidadDireccion );
    sessionStorage.setItem("informeentidad.anio", anio );
    sessionStorage.setItem("informeentidad.mes", mes );
    sessionStorage.setItem("informeentidad.saldoInicial", saldoInicial ); 
    sessionStorage.setItem("informeentidad.estado", estadoInforme ); 
    window.location.href = contextPath + 'informes/ingresos';    
}


function irGastos(informeEntidadesId, entidadNombre, entidadRepresentanteLegal, entidadDireccion, anio, mes, saldoInicial, estadoInforme){
    sessionStorage.setItem("entidad.informeMensualId", informeEntidadesId );
    sessionStorage.setItem("entidad.nombre", entidadNombre );
    sessionStorage.setItem("entidad.repLegal", entidadRepresentanteLegal );
    sessionStorage.setItem("entidad.direccion", entidadDireccion );
    sessionStorage.setItem("informeentidad.anio", anio );
    sessionStorage.setItem("informeentidad.mes", mes );
    sessionStorage.setItem("informeentidad.saldoInicial", saldoInicial );
    sessionStorage.setItem("informeentidad.estado", estadoInforme ); 
    window.location.href = contextPath + 'informes/gastos';
}

function irDocumentos(informeEntidadesId, entidadNombre, entidadRepresentanteLegal, entidadDireccion, anio, mes, saldoInicial, estadoInforme){
    sessionStorage.setItem("entidad.informeMensualId", informeEntidadesId );
    sessionStorage.setItem("entidad.nombre", entidadNombre );
    sessionStorage.setItem("entidad.repLegal", entidadRepresentanteLegal );
    sessionStorage.setItem("entidad.direccion", entidadDireccion );
    sessionStorage.setItem("informeentidad.anio", anio );
    sessionStorage.setItem("informeentidad.mes", mes );
    sessionStorage.setItem("informeentidad.saldoInicial", saldoInicial );
    sessionStorage.setItem("informeentidad.estado", estadoInforme ); 
    window.location.href = contextPath + 'informes/documentos';
}


function verIngresos(informeEntidadesId, entidadNombre, entidadRepresentanteLegal, entidadDireccion, anio, mes, saldoInicial, estadoInforme){
    sessionStorage.setItem("entidad.informeMensualId", informeEntidadesId );
    sessionStorage.setItem("entidad.nombre", entidadNombre );
    sessionStorage.setItem("entidad.repLegal", entidadRepresentanteLegal );
    sessionStorage.setItem("entidad.direccion", entidadDireccion );
    sessionStorage.setItem("informeentidad.anio", anio );
    sessionStorage.setItem("informeentidad.mes", mes );
    sessionStorage.setItem("informeentidad.saldoInicial", saldoInicial );
    sessionStorage.setItem("informeentidad.estado", estadoInforme );
    window.location.href = contextPath + 'informes/ingresos/ver';
}

function verGastos(informeEntidadesId, entidadNombre, entidadRepresentanteLegal, entidadDireccion, anio, mes, saldoInicial, estadoInforme){
    sessionStorage.setItem("entidad.informeMensualId", informeEntidadesId );
    sessionStorage.setItem("entidad.nombre", entidadNombre );
    sessionStorage.setItem("entidad.repLegal", entidadRepresentanteLegal );
    sessionStorage.setItem("entidad.direccion", entidadDireccion );
    sessionStorage.setItem("informeentidad.anio", anio );
    sessionStorage.setItem("informeentidad.mes", mes );
    sessionStorage.setItem("informeentidad.saldoInicial", saldoInicial );
    sessionStorage.setItem("informeentidad.estado", estadoInforme );
    window.location.href = contextPath + 'informes/gastos/ver';
}

function verDocumentos(informeEntidadesId, entidadNombre, entidadRepresentanteLegal, entidadDireccion, anio, mes, saldoInicial, estadoInforme){
    sessionStorage.setItem("entidad.informeMensualId", informeEntidadesId );
    sessionStorage.setItem("entidad.nombre", entidadNombre );
    sessionStorage.setItem("entidad.repLegal", entidadRepresentanteLegal );
    sessionStorage.setItem("entidad.direccion", entidadDireccion );
    sessionStorage.setItem("informeentidad.anio", anio );
    sessionStorage.setItem("informeentidad.mes", mes );
    sessionStorage.setItem("informeentidad.saldoInicial", saldoInicial );
    sessionStorage.setItem("informeentidad.estado", estadoInforme );
    window.location.href = contextPath + 'informes/documentos/ver';
}

/****************************** RPORTE *******************************************************/
function verReporteInforme(id, saldoInicial, entidadNombre, entidadRepresentanteLegal, entidadRepLegalNumDoc, entidadDireccion,
                           entidadRuc, anio, mes) {
    console.log("verReporteInforme");
    mes = obtenerNombreMes(mes);
    var url = contextPath + 'reportes/ver/' + id + '?saldoInicial=' + saldoInicial + '&entidad=' + entidadNombre + '&repLegalNombres=' + entidadRepresentanteLegal + '&repLegalNumDoc=' + entidadRepLegalNumDoc + '&direccion=' + entidadDireccion
                                   + '&ruc= ' + entidadRuc  + '&anio= ' + anio + '&mes= ' + mes;
    console.log(url);
    window.open(url);
}