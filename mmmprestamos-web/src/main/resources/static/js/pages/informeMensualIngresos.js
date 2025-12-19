var urlApiMantenimiento;
var urlApiParametros;
var urlInformes;
var idInformeMensual;
var idInformeMensualIngreso;

$(document).ready(function() {
    console.log("infomes ingresos ready....");
    $('[data-bs-toggle="tooltip"]').tooltip();
    $(document).ajaxStop($.unblockUI);

    urlApiMantenimiento =  sessionStorage.getItem("sistema.urlApiMantenimiento");
    urlApiParametros =  sessionStorage.getItem("sistema.urlApiParametros");
    urlInformes =  sessionStorage.getItem("sistema.urlInformes");
    idInformeMensual = sessionStorage.getItem("entidad.informeMensualId");

    // Obtener los valores desde sessionStorage
    var entidadNombre = sessionStorage.getItem("entidad.nombre");
    var entidadRepLegal = sessionStorage.getItem("entidad.repLegal");
    var entidadDireccion = sessionStorage.getItem("entidad.direccion");
    var anio = sessionStorage.getItem("informeentidad.anio");
    var mes = sessionStorage.getItem("informeentidad.mes");
    var saldoInicial = sessionStorage.getItem("informeentidad.saldoInicial");

    // Asignar los valores a los campos correspondientes
    $("#entidadNombre").val(entidadNombre);  // Campo de entidad
    $("#repLegal").val(entidadRepLegal);      // Campo de representante legal
    $("#direccion").val(entidadDireccion);    // Campo de dirección
    $("#anio").val(anio);                     // Campo de año
    $("#mes").val(obtenerNombreMes(mes));
    $("#saldoInicial").val(saldoInicial);     // Campo de saldo inicial
    //informeMensualIngresoFormSettings(urlInformes, -1);
    cargarInformeIngresosTable();

});

$("#regresarBtn").click(function() {
    window.location.href = contextPath + 'informes';
});


function cargarInformeIngresosTable() {
    var payload = {        
        idInformeMensual : idInformeMensual
    }

    $.ajax({
        url : urlInformes + '/informeingresos/list', 
        method: 'post',        
        data: payload,
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="../img/busy.gif" />Cargando...</h1>' });
        },
        success: function (result) {
            console.log("results for informes ingresos table:");
            console.log(result);
            
            var table = $('#ingresosTable').DataTable({
                oLanguage: {
                    "sSearch": '<span class="input-group-addon"><i class="glyphicon glyphicon-search"></i></span>',
                    "sEmptyTable": "No hay datos que mostrar.",
                    "sProcessing": "Procesando...",
                    "sLengthMenu": "Mostrar _MENU_ registros",
                    "sZeroRecords": "No se encontraron resultados",
                    "sInfo": "Mostrando del _START_ al _END_ de _TOTAL_ registros",
                    "sInfoEmpty": "Mostrando del 0 al 0 de 0 registros",
                    "sLoadingRecords": "Cargando...",
                    "oPaginate": {
                        "sFirst": "<<",
                        "sLast": ">>",
                        "sNext": ">",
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
                        "data": "asunto",
                        "orderable": false
                    },
                    { "title": "ASUNTO", "width": "120px", "data": "asunto", "orderable": false },
                    { "title" : "FECHA DE REGISTRO",
                        "width" : "100px",
                        "data": null,
                        "orderable": false,
                        "render" : function (data, type, row) {
                            return main.toFormatDateDDMMYYYY(data.fechaCreacion);                            
                        }
                    },
                    
                    { "title": "MONTO S/", 
                      "width": "120px", 
                      "data": "montoSoles", 
                      "orderable": false
                    },   
                    { "title" : "OBSERVACIONES",
                        "width" : "180px",
                        "orderable": false,
                        "data": "observaciones"                        
                    },
                    {
                        "title": "OPCIONES",
                        "width": "90px",
                        "orderable": false,
                        "data": null,
                        "render": function (data, type, row) {
                            if(data.informeIngresosId != null){
                                return '<button type="button" class="btn btn-primary btn-xs" onclick="editarIngreso(\''+ data.informeIngresosId + ' \', \'' + data.asunto + '\')" data-bs-toggle="tooltip" title="Editar Ingreso"><i class="fa fa-edit"></i>EDITAR</button>';
                            }else {
                                return '<button type="button" class="btn btn-outline-info btn-xs"  onclick="registrarIngreso(\''+ data.asunto + ' \', \'' + data.parametroIdTipoIngreso  +'\')" data-bs-toggle="tooltip" title="Registrar Ingreso"><i class="fa fa-plus-square"></i>AGREGAR</button>';
                            }
        
                        }
                    }
                ],
                "drawCallback": function () {
                    var datosColumna = $('#ingresosTable').DataTable().column(3).data();
                    var datosSoles= eval(datosColumna.toArray()); 

                    var montoTotalSoles = 0;

                    var oTable = $('#ingresosTable').DataTable();
                    var info = oTable.page.info();  
                    console.log("info="+info);        
                    var totalItems = info.recordsTotal;
                    console.log("totalItems="+totalItems);

                    datosSoles.forEach(function(monto) {
                        console.log("monto=");
                        console.log(monto);
                        if(monto != null){
                            montoTotalSoles = montoTotalSoles + parseFloat(monto);                
                        }
                        
                    });
                    console.log("montoTotalSoles=");
                    console.log(montoTotalSoles);

                    if(totalItems <= 10){
                        console.log("ingresos menor = a 10 items");
                        var subTotalSoles = montoTotalSoles.toFixed(2);
                        console.log("subTotalSoles:" + subTotalSoles);                        
                        $('#subtotalIngresos').html(subTotalSoles);
                                        
                        var saldoInicialMes = parseFloat(sessionStorage.getItem("informeentidad.saldoInicial"));
                        var totalIngresos = 0;
                        totalIngresos = parseFloat(subTotalSoles) + saldoInicialMes;
                        console.log("totalIngresos:" + totalIngresos);                        
                        $('#totalIngresos').html(totalIngresos.toFixed(2));
                        
                        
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
    
/****************************************************************************************************************** */
function calcularMontoSolesUpdate() {
    // Obtener los valores de los campos montoTipoCambio y montoDolares
    var montoTipoCambio = parseFloat( $('#informeMensualIngresoUpdateForm #montoTipoCambio').val() )  || 0;
    var montoDolares = parseFloat( $('#informeMensualIngresoUpdateForm #montoDolares').val() )  || 0;

    // Calcular el monto en Soles (multiplicando tipo de cambio por monto en dólares)
    var montoSoles = montoTipoCambio * montoDolares;

    $('#informeMensualIngresoUpdateForm #montoSoles').val( montoSoles.toFixed(2) );//  Formatear con dos decimales
}

$(document).on("change", "#informeMensualIngresoUpdateForm #montoTipoCambio", function() {
    console.log("change montoTipoCambio");
    calcularMontoSolesUpdate();
});

$(document).on("change", "#informeMensualIngresoUpdateForm #montoDolares", function() {
    console.log("change montoDolares");
    calcularMontoSolesUpdate();
});

function editarIngreso(informeIngresosId, asunto){
    $.ajax({
        type : 'get',
        url : urlInformes + '/informeingresos/get/' + informeIngresosId ,
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="../img/busy.gif"/>Cargando...</h1>' });
        },
        success : function(response) {
            var modal = new bootstrap.Modal(document.getElementById('informeMensualIngresoUpdateModal'));
            modal.show();
            $("#informeMensualIngresoUpdateModalTitle").text("EDITAR INGRESO MENSUAL");

            var datos = response;
            var anio = sessionStorage.getItem("informeentidad.anio");
            var mes = sessionStorage.getItem("informeentidad.mes");
            $('#informeMensualIngresoUpdateForm #anio').val(anio);            
            $('#informeMensualIngresoUpdateForm #mes').val(obtenerNombreMes(mes));
            $('#informeMensualIngresoUpdateForm #asunto').val(asunto);
            
            $('#informeMensualIngresoUpdateForm #divTipoCambio').hide(); 
            cargarSelectTipoMonedaUpdate(datos);                        

            $('#informeMensualIngresoUpdateForm #montoSoles').val(datos.montoSoles);
            $('#informeMensualIngresoUpdateForm #observaciones').val(datos.observaciones);

            idInformeMensualIngreso = datos.informeIngresosId;
        },
        error: function (error) {
            swal({
                title : "Error",
                text: 'Error al editar Ingreso Mensual. Intente en unos minutos.',
                type : "error",
                confirmButtonText : "Aceptar"
            }).catch(swal.noop);
        }
    });

}


function cargarSelectTipoMonedaUpdate(datos) {
    var $selectTipoMoneda = $('#informeMensualIngresoUpdateForm #ParametroIdTipoMonedaId');
    $selectTipoMoneda.empty();
    $selectTipoMoneda.append('<option value="">- SELECCIONAR -</option>');

    var tipoMonedaSaved = datos.parametroIdTipoMonedaId;

    $.ajax({
        type: 'get',
        url: urlApiParametros + "/list/get/" + CONST_COD_PAR_TIP_MONEDA,
        success: function(response) {
            response.forEach(function(d, i) {
                if(tipoMonedaSaved == d.ParametroId){
                    $selectTipoMoneda.append('<option selected value="'+d.ParametroId+'">'+d.Descripcion+'</option>');
                }else {
                    $selectTipoMoneda.append('<option value="'+d.ParametroId+'">'+d.Descripcion+'</option>');
                }
                
            });
        },
        complete: function(response) {
            $('#informeMensualIngresoUpdateForm #montoSoles').prop( "required", true );
            if(tipoMonedaSaved == CONST_ID_PAR_TIPO_MONEDA_DOLARES){                
                $('#informeMensualIngresoUpdateForm #divTipoCambio').show();
                $('#informeMensualIngresoUpdateForm #montoDolares').val(datos.montoDolares);
                $('#informeMensualIngresoUpdateForm #montoTipoCambio').val(datos.tipoDeCambio);
                $('#informeMensualIngresoUpdateForm #montoDolares').prop( "required", true );
                $('#informeMensualIngresoUpdateForm #montoTipoCambio').prop( "required", true );
            }else if(tipoMonedaSaved == CONST_ID_PAR_TIPO_MONEDA_SOLES){
                $('#informeMensualIngresoUpdateForm #montoDolares').prop( "required", false );
                $('#informeMensualIngresoUpdateForm #montoTipoCambio').prop( "required", false );
            }
        }    
    });

}

$(document).on('change', '#informeMensualIngresoUpdateForm #ParametroIdTipoMonedaId', function() {
    var _tipoMoneda = $("#informeMensualIngresoUpdateForm #ParametroIdTipoMonedaId").val();
    console.log("select _tipoMoneda:" + _tipoMoneda);
    $('#informeMensualIngresoUpdateForm #montoSoles').prop( "required", true );

    if(_tipoMoneda == CONST_ID_PAR_TIPO_MONEDA_DOLARES){
        $('#informeMensualIngresoUpdateForm #divTipoCambio').show();
        $('#informeMensualIngresoUpdateForm #montoDolares').prop( "required", true );
        $('#informeMensualIngresoUpdateForm #montoTipoCambio').prop( "required", true );
    }else if(_tipoMoneda == CONST_ID_PAR_TIPO_MONEDA_SOLES){
        $('#informeMensualIngresoUpdateForm #divTipoCambio').hide();
        $('#informeMensualIngresoUpdateForm #montoTipoCambio').val("");
        $('#informeMensualIngresoUpdateForm #montoDolares').val("");
        $('#informeMensualIngresoUpdateForm #montoDolares').prop( "required", false );
        $('#informeMensualIngresoUpdateForm #montoTipoCambio').prop( "required", false );
    }
    
});

$('#informeMensualIngresoUpdateForm').validator().on('submit', function (e) {
    console.log("clic grabar update informe ingreso......." + idInformeMensualIngreso);

    if (e.isDefaultPrevented()) {
        console.log("error de validacion.......");
        swal({
            title: "Error",
            text: "El Formulario presenta errores de validación, favor de verificar.",
            type: "error",
            confirmButtonText: "Aceptar"
        }).catch(swal.noop);

    } else {
        console.log("informeMensualIngresoUpdateForm validacion ok..");
        e.preventDefault();
        var $form = $(e.target);
        main.toUpperCaseInputs();  

        var payload = null;

        if( parseInt( $("#informeMensualIngresoUpdateForm #ParametroIdTipoMonedaId").val() ) === CONST_ID_PAR_TIPO_MONEDA_SOLES ) {
            console.log("pago soles"); 
            payload = {                
                "parametroIdTipoMonedaId":  parseInt($("#informeMensualIngresoUpdateForm #ParametroIdTipoMonedaId").val()) ,
                "montoSoles":  parseFloat($("#informeMensualIngresoUpdateForm #montoSoles").val()) ,
                "montoDolares": 0,
				"tipoDeCambio": 0,
                "observaciones":  $("#informeMensualIngresoUpdateForm #observaciones").val(),
                "usuarioModificacion": parseInt($("#informeIngresosEntidadForm #hidUsuarioId").val() )
            }
        }else {
            console.log("pago dolares"); 
            payload = {                       
                "parametroIdTipoMonedaId":  parseInt($("#informeMensualIngresoUpdateForm #ParametroIdTipoMonedaId").val()) ,
                "montoSoles":  parseFloat($("#informeMensualIngresoUpdateForm #montoSoles").val()) ,
                "montoDolares":  parseFloat($("#informeMensualIngresoUpdateForm #montoDolares").val()) ,            
                "tipoDeCambio":  parseFloat($("#informeMensualIngresoUpdateForm #montoTipoCambio").val()) , 
                "observaciones":  $("#informeMensualIngresoUpdateForm #observaciones").val(),
                "usuarioModificacion": parseInt($("#informeIngresosEntidadForm #hidUsuarioId").val() )
            }
        }

        console.log("payload:");
        console.log(payload);

        $.ajax({
            type: 'post',
            beforeSend: function(){
                $("#informeMensualIngresoUpdateModal").modal("hide");
                $.blockUI({ message: '<h1><img src="../img/busy.gif"/>Grabando...</h1>' });
            },
            url :  urlInformes + '/informeingresos/update/' + idInformeMensualIngreso,
            data: payload,
            success: function(response) {                
                    swal({
                        title: "&Eacute;xito",
                        text: "DATOS REGISTRADOS EXITOSAMENTE",
                        type: "success",
                        timer: 1500,
                        confirmButtonText: "Aceptar"
                    }).catch(swal.noop);
                    cargarInformeIngresosTable();                                                      
            },
            error: function(error) {
                $("#informeMensualIngresoUpdateModal").modal("show");
                swal({
                    title: "Error",
                    text: 'Error al actualizar Ingreso. Intente en unos minutos. ',
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
                console.log(error);
            }
        });
        //fin ajax

    }//fin if
});

/*********************************************************************************************** */
function calcularMontoSoles() {
    // Obtener los valores de los campos montoTipoCambio y montoDolares
    var montoTipoCambio = parseFloat( $('#informeMensualIngresoForm #montoTipoCambio').val() )  || 0;
    var montoDolares = parseFloat( $('#informeMensualIngresoForm #montoDolares').val() )  || 0;

    // Calcular el monto en Soles (multiplicando tipo de cambio por monto en dólares)
    var montoSoles = montoTipoCambio * montoDolares;

    $('#informeMensualIngresoForm #montoSoles').val( montoSoles.toFixed(2) );//  Formatear con dos decimales
    //$("#informeMensualIngresoForm").bootstrapValidator('revalidateField', 'montoSoles');
   // $("#informeMensualIngresoForm").bootstrapValidator('revalidateField', 'montoDolares');
}

$(document).on("change", "#informeMensualIngresoForm #montoTipoCambio", function() {
    console.log("change montoTipoCambio");
    calcularMontoSoles();
});

$(document).on("change", "#informeMensualIngresoForm #montoDolares", function() {
    console.log("change montoDolares");
    calcularMontoSoles();
});

/**************************************************************************************/
$('#informeMensualIngresoForm').validator().on('submit', function (e) {
    console.log("clic grabar  informe ingreso.......");

    if (e.isDefaultPrevented()) {
        console.log("error de validacion.......");
        swal({
            title: "Error",
            text: "El Formulario presenta errores de validación, favor de verificar.",
            type: "error",
            confirmButtonText: "Aceptar"
        }).catch(swal.noop);

    } else {
        console.log("informeMensualIngresoForm validacion ok..");
        e.preventDefault();
        var $form = $(e.target);
        main.toUpperCaseInputs();

        var payload = null;

        if( parseInt( $("#informeMensualIngresoForm #ParametroIdTipoMonedaId").val() ) === CONST_ID_PAR_TIPO_MONEDA_SOLES ) {
            console.log("pago soles");
            payload = {
                "informeEntidadesId": parseInt(idInformeMensual) ,
                "parametroIdTipoMonedaId":  parseInt($("#informeMensualIngresoForm #ParametroIdTipoMonedaId").val()) ,
                "parametroIdTipoIngreso": parseInt( $('#informeMensualIngresoForm #parametroIdTipoIngreso').val() ) ,
                "montoSoles":  parseFloat($("#informeMensualIngresoForm #montoSoles").val()) ,
                "montoDolares": null,
                "tipoDeCambio": null,
                "observaciones":  $("#informeMensualIngresoForm #observaciones").val(),
                "usuarioCreacion": parseInt($("#informeIngresosEntidadForm #hidUsuarioId").val() )
            }
        }else {
            console.log("pago dolares");
            payload = {
                "informeEntidadesId": parseInt(idInformeMensual) ,
                "parametroIdTipoMonedaId":  parseInt($("#informeMensualIngresoForm #ParametroIdTipoMonedaId").val()) ,
                "parametroIdTipoIngreso": parseInt( $('#informeMensualIngresoForm #parametroIdTipoIngreso').val() ) ,
                "montoSoles":  parseFloat($("#informeMensualIngresoForm #montoSoles").val()) ,
                "montoDolares":  parseFloat($("#informeMensualIngresoForm #montoDolares").val()) ,
                "tipoDeCambio":  parseFloat($("#informeMensualIngresoForm #montoTipoCambio").val()) ,
                "observaciones":  $("#informeMensualIngresoForm #observaciones").val(),
                "usuarioCreacion": parseInt($("#informeIngresosEntidadForm #hidUsuarioId").val() )
            }
        }

        console.log("payload:");
        console.log(payload);

        $.ajax({
            type: 'post',
            beforeSend: function(){
                $("#informeMensualIngresoModal").modal("hide");
                $.blockUI({ message: '<h1><img src="../img/busy.gif"/>Grabando...</h1>' });
            },
            url :  urlInformes + '/informeingresos/insert',
            data: payload,
            success: function(response) {
                swal({
                    title: "&Eacute;xito",
                    text: "DATOS REGISTRADOS EXITOSAMENTE",
                    type: "success",
                    timer: 1500,
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
                cargarInformeIngresosTable();
            },
            error: function(error) {
                $("#informeMensualIngresoModal").modal("show");
                swal({
                    title: "Error",
                    text: 'Error al registrar Ingreso. Intente en unos minutos. ',
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
                console.log(error);
            }
        });
        //fin ajax

    }//fin if
});

/***********************************************************************************/
function registrarIngreso(asunto, parametroIdTipoIngreso){
    console.log("registrarIngreso parametroIdTipoIngreso:" + parametroIdTipoIngreso);
    var modal = new bootstrap.Modal(document.getElementById('informeMensualIngresoModal'));
    modal.show();    
    $("#informeMensualIngresoModalTitle").text("AGREGAR INGRESO MENSUAL");
    // $('#informeMensualIngresoForm').bootstrapValidator("resetForm",true);
    // $("#informeMensualIngresoForm").bootstrapValidator('revalidateField', 'montoDolares');
    // $("#informeMensualIngresoForm").bootstrapValidator('revalidateField', 'montoTipoCambio');
    //SETEA VALORES
    var anio = sessionStorage.getItem("informeentidad.anio");
    var mes = sessionStorage.getItem("informeentidad.mes");
    console.log("anio:" + anio);
    console.log("mes:" + mes);
    $('#informeMensualIngresoForm #anio').val(anio);
    $('#informeMensualIngresoForm #mes').val(obtenerNombreMes(mes));
    $('#informeMensualIngresoForm #asunto').val(asunto);
    $('#informeMensualIngresoForm #parametroIdTipoIngreso').val(parametroIdTipoIngreso);
    $('#informeMensualIngresoForm #divTipoCambio').hide();
    cargarSelectTipoMoneda();
    $('#informeMensualIngresoForm #ParametroIdTipoMonedaId').prop( "required", true );
    $('#informeMensualIngresoForm #montoSoles').prop( "required", true );

    $('#informeMensualIngresoForm #ParametroIdTipoMonedaId').val("");
    $('#informeMensualIngresoForm #montoSoles').val("");
    $('#informeMensualIngresoForm #montoDolares').val("");
    $('#informeMensualIngresoForm #observaciones').val("");    
}

$(document).on('change', '#informeMensualIngresoForm #ParametroIdTipoMonedaId', function() {
    var _tipoMoneda = $("#informeMensualIngresoForm #ParametroIdTipoMonedaId").val();
    console.log("select _tipoMoneda:" + _tipoMoneda);
    $('#informeMensualIngresoForm #montoSoles').prop( "required", true );

    if(_tipoMoneda == CONST_ID_PAR_TIPO_MONEDA_DOLARES){
        $('#informeMensualIngresoForm #divTipoCambio').show();
        $('#informeMensualIngresoForm #montoDolares').prop( "required", true );
        $('#informeMensualIngresoForm #montoTipoCambio').prop( "required", true );

    }else if(_tipoMoneda == CONST_ID_PAR_TIPO_MONEDA_SOLES){
        $('#informeMensualIngresoForm #divTipoCambio').hide();
        $('#informeMensualIngresoForm #montoTipoCambio').val("");
        $('#informeMensualIngresoForm #montoDolares').val("");
        $('#informeMensualIngresoForm #montoDolares').prop( "required", false );
        $('#informeMensualIngresoForm #montoTipoCambio').prop( "required", false );
        //$("#informeMensualIngresoForm").bootstrapValidator('revalidateField', 'montoDolares');
        //$("#informeMensualIngresoForm").bootstrapValidator('revalidateField', 'montoTipoCambio');
    }
    
});

function cargarSelectTipoMoneda() {
    var $selectTipoMoneda = $('#informeMensualIngresoForm #ParametroIdTipoMonedaId');
    $selectTipoMoneda.empty();
    $selectTipoMoneda.append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: urlApiParametros + "/list/get/" + CONST_COD_PAR_TIP_MONEDA,
        success: function(response) {
            response.forEach(function(d, i) {
                $selectTipoMoneda.append('<option value="'+d.ParametroId+'">'+d.Descripcion+'</option>');
            });
        }
    });

}


function informeMensualIngresoFormSettings(urlEndpoint, informeId) {
    console.log("informeMensualIngresoFormSettings....");
    $("#informeMensualIngresoForm").bootstrapValidator({
        feedbackIcons : {
            valid : 'glyphicon glyphicon-ok',
            invalid : 'glyphicon glyphicon-remove',
            validating : 'glyphicon glyphicon-refresh'
        },
        excluded: [':disabled'],
        fields : {
            'ParametroIdTipoMonedaId' : {
                validators : {
                    notEmpty : {
                        message : 'El campo Moneda es obligatorio'
                    }
                }
            },
            'montoSoles' : {
                validators : {
                    notEmpty : {
                        message : 'El campo Monto Soles es obligatorio'
                    },
                    regexp: {
                        regexp: /^([0-9]{1,10}(\.[0-9]{1,2})?)$/,
                        message: 'Solo N&uacute;meros enteros o con dos decimales'
                    }
                }
            },
            'montoTipoCambio' : {
                validators: {
                    callback: {
                        message: 'El campo Tipo de Cambio es obligatorio',
                        callback: function(value, validator, $field) {
                            var tipoMoneda = $('#informeMensualIngresoForm #ParametroIdTipoMonedaId').val();
                            console.log("tipoMoneda validation:" + tipoMoneda);
                            console.log("montoTipoCambio validation value:" + value);
                            if ( tipoMoneda ==CONST_ID_PAR_TIPO_MONEDA_DOLARES && $.trim(value).length > 0 ) {
                                return true;
                            } else {
                                return false;
                            }
                        }
                    },
                    regexp: {
                        regexp: /^([0-9]{1,10}(\.[0-9]{1,2})?)$/,
                        message: 'Solo N&uacute;meros enteros o con dos decimales'
                    }
                }
            },
            'montoDolares' : {
                validators: {
                    callback: {
                        message: 'El campo Monto Dolares es obligatorio',
                        callback: function(value, validator, $field) {
                            var tipoMoneda = $('#informeMensualIngresoForm #ParametroIdTipoMonedaId').val();
                            console.log("tipoMoneda validation:" + tipoMoneda);
                            console.log("monto dolares validation value:" + value);
                            if ( tipoMoneda ==CONST_ID_PAR_TIPO_MONEDA_DOLARES && $.trim(value).length > 0 ) {
                                return true;
                            } else {
                                return false;
                            }
                        }
                    },
                    regexp: {
                        regexp: /^([0-9]{1,10}(\.[0-9]{1,2})?)$/,
                        message: 'Solo N&uacute;meros enteros o con dos decimales'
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
        console.log("informeMensualIngresoFormSettings validacion de campos ok");        
        e.preventDefault();

        var $form = $(e.target);
        main.toUpperCaseInputs();
        console.log("urlEndpoint:"+ urlEndpoint);
        var entidadId = sessionStorage.getItem("usuario.EntidadId");
        var usuarioEntidadId = sessionStorage.getItem("usuario.Id");
        var payload = null;

        console.log("pago soles"); 
        console.log($("#informeMensualIngresoForm #ParametroIdTipoMonedaId").val()); 
        if( parseInt( $("#informeMensualIngresoForm #ParametroIdTipoMonedaId").val() ) === CONST_ID_PAR_TIPO_MONEDA_SOLES ) {
            console.log("pago soles"); 
            payload = {
                "informeEntidadesId": parseInt(idInformeMensual) ,
                "parametroIdTipoMonedaId":  parseInt($("#informeMensualIngresoForm #ParametroIdTipoMonedaId").val()) ,
                "parametroIdTipoIngreso": parseInt( $('#informeMensualIngresoForm #parametroIdTipoIngreso').val() ) ,
                "montoSoles":  parseFloat($("#informeMensualIngresoForm #montoSoles").val()) ,                
                "observaciones":  $("#informeMensualIngresoForm #observaciones").val(),
                "usuarioCreacion": parseInt($("#informeIngresosEntidadForm #hidUsuarioId").val() )
            }
        }else {
            console.log("pago dolares"); 
            payload = {
                "informeEntidadesId": parseInt(idInformeMensual) ,            
                "parametroIdTipoMonedaId":  parseInt($("#informeMensualIngresoForm #ParametroIdTipoMonedaId").val()) ,
                "parametroIdTipoIngreso": parseInt( $('#informeMensualIngresoForm #parametroIdTipoIngreso').val() ) ,
                "montoSoles":  parseFloat($("#informeMensualIngresoForm #montoSoles").val()) ,
                "montoDolares":  parseFloat($("#informeMensualIngresoForm #montoDolares").val()) ,            
                "tipoDeCambio":  parseFloat($("#informeMensualIngresoForm #montoTipoCambio").val()) , 
                "observaciones":  $("#informeMensualIngresoForm #observaciones").val(),
                "usuarioCreacion": parseInt($("#informeIngresosEntidadForm #hidUsuarioId").val() )
            }
        }
       
        console.log("payload: insert....");
        console.log(payload);

        $.ajax({
            type: 'post',
            url: urlEndpoint + "/informeingresos/insert",
            data: payload,
            beforeSend: function(){
                $("#informeMensualIngresoModal").modal("hide");
                $.blockUI({ message: '<h1><img src="../img/busy.gif"/>Grabando...</h1>' });
            },
            success: function (response) {
                    swal({
                        title: "&Eacute;xito",
                        text: "DATOS REGISTRADOS EXITOSAMENTE",
                        type: "success",
                        timer: 1500,
                        confirmButtonText: "Aceptar"
                    }).catch(swal.noop);
                    //$("#informeMensualIngresoModal").modal("hide");
                cargarInformeIngresosTable();
            }, complete: function(response) {
                console.log("complete..");
            },
            error: function(error) {
                $("#informeMensualIngresoModal").modal("show");
                console.log("error al grabar ingreso. ");
                swal({
                    title: "Error",
                    text: 'Error al grabar Ingreso. Intente en unos minutos.',
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
            }
        });
    });
}
/******************************************************************************************************* */
$("#btnirDocumentos").click(function() {
    window.location.href = contextPath + 'informes/documentos';
});

$("#btnirGastos").click(function() {
    window.location.href = contextPath + 'informes/gastos';
});