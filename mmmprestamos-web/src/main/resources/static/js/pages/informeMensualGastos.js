var urlApiMantenimiento;
var urlApiParametros;
var urlInformes;
var idInformeMensual;
var idInformeMensualGasto;

$(document).ready(function() {
    console.log("infomes gastos ready....");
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

    // Asignar los valores a los campos correspondientes
    $("#entidadNombre").val(entidadNombre);  // Campo de entidad
    $("#repLegal").val(entidadRepLegal);      // Campo de representante legal
    $("#direccion").val(entidadDireccion);    // Campo de dirección
    $("#anio").val(anio);                     // Campo de año        
    $("#mes").val(obtenerNombreMes(mes));

    cargarInformeGastosTable();
});

//******************************************************************************************************** */
$("#regresarBtn").click(function() {
    window.location.href = contextPath + 'informes';
});

function cargarInformeGastosTable() {
    var payload = {        
        idInformeMensual : idInformeMensual
    }
    $.ajax({
        url : urlInformes + '/informegastos/list', 
        method: 'post',        
        data: payload,
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="../img/busy.gif" />Cargando...</h1>' });
        },
        success: function (result) {
            console.log("results for informes gastos table:");
            console.log(result);
            
            var table = $('#gastosTable').DataTable({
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
                        "width" : "90px",
                        "data": null,
                        "orderable": false,
                        "render" : function (data, type, row) {
                              return main.toFormatDateDDMMYYYY(data.fechaCreacion);
                        }
                    },
                    { "title": "MONTO S/", "width": "120px", "data": "montoSoles", "orderable": false },                                      
                    { "title": "OBSERVACIONES", "width": "200px", "data": "observaciones", "orderable": false },
                    {
                        "title": "OPCIONES",
                        "width": "100px",
                        "orderable": false,
                        "data": null,
                        "render": function (data, type, row) {
                            if(data.informeGastosId != null){
                                return '<button type="button" class="btn btn-primary btn-xs" onclick="editarGasto(\''+ data.informeGastosId + ' \', \'' + data.asunto +'\')" data-bs-toggle="tooltip" title="Editar Gasto"><i class="fa fa-edit"></i>EDITAR</button>';
                            }else {
                                return '<button type="button" class="btn btn-primary btn-xs"  onclick="registrarGasto(\''+ data.asunto + ' \', \'' + data.parametroIdTipoGasto  +'\')" data-bs-toggle="tooltip" title="Registrar Gasto"><i class="fa fa-plus-square"></i>AGREGAR</button>';
                            }
        
                        }
                    }
                ],
                "drawCallback": function () {
                    var datosColumna = $('#gastosTable').DataTable().column(3).data();
                    var datosSoles= eval(datosColumna.toArray()); 

                    var montoTotalSoles = 0;

                    var oTable = $('#gastosTable').DataTable();
                    var info = oTable.page.info();  
                    console.log("info="+info);        
                    var totalItems = info.recordsTotal;
                    console.log("totalItems="+totalItems);

                    datosSoles.forEach(function(monto) {
                        if( monto != null){
                            montoTotalSoles = montoTotalSoles + parseFloat(monto);                
                        }    
                        
                    });
                    console.log("montoTotalSoles=");
                    console.log(montoTotalSoles);

                    if(totalItems <= 10){
                        console.log("gastos menor = a 10 items");
                        var totalSoles = montoTotalSoles.toFixed(2);                        
                        $('#totalGastos').html(totalSoles);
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

/************************************************************************************** */
function calcularMontoSoles() {
    // Obtener los valores de los campos montoTipoCambio y montoDolares
    var montoTipoCambio = parseFloat( $('#informeMensualGastoForm #montoTipoCambio').val() )  || 0;
    var montoDolares = parseFloat( $('#informeMensualGastoForm #montoDolares').val() )  || 0;

    // Calcular el monto en Soles (multiplicando tipo de cambio por monto en dólares)
    var montoSoles = montoTipoCambio * montoDolares;

    $('#informeMensualGastoForm #montoSoles').val( montoSoles.toFixed(2) );//  Formatear con dos decimales
}

$(document).on("change", "#informeMensualGastoForm #montoTipoCambio", function() {
    console.log("change montoTipoCambio");
    calcularMontoSoles();
});

$(document).on("change", "#informeMensualGastoForm #montoDolares", function() {
    console.log("change montoDolares");
    calcularMontoSoles();
});

function registrarGasto(asunto, parametroIdTipoGasto){
    var modal = new bootstrap.Modal(document.getElementById('informeMensualGastoModal'));
    modal.show();    
    $("#informeMensualGastoModalTitle").text("AGREGAR GASTO MENSUAL");
    //SETEA VALORES
    var anio = sessionStorage.getItem("informeentidad.anio");
    var mes = sessionStorage.getItem("informeentidad.mes");
    $('#informeMensualGastoForm #anio').val(anio);
    $('#informeMensualGastoForm #mes').val(obtenerNombreMes(mes));
    $('#informeMensualGastoForm #asunto').val(asunto);
    $('#informeMensualGastoForm #parametroIdTipoGasto').val(parametroIdTipoGasto);
    $('#informeMensualGastoForm #divTipoCambio').hide();
    cargarSelectTipoMoneda();
    $('#informeMensualGastoForm #ParametroIdTipoMonedaId').prop( "required", true );
    $('#informeMensualGastoForm #montoSoles').prop( "required", true );

    $('#informeMensualGastoForm #ParametroIdTipoMonedaId').val("");
    $('#informeMensualGastoForm #montoSoles').val("");
    $('#informeMensualGastoForm #montoDolares').val("");
    $('#informeMensualGastoForm #observaciones').val("");

}


function cargarSelectTipoMoneda() {
    var $selectTipoMoneda = $('#informeMensualGastoForm #ParametroIdTipoMonedaId');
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

$(document).on('change', '#informeMensualGastoForm #ParametroIdTipoMonedaId', function() {
    var _tipoMoneda = $("#informeMensualGastoForm #ParametroIdTipoMonedaId").val();
    console.log("select _tipoMoneda:" + _tipoMoneda);

    if(_tipoMoneda == CONST_ID_PAR_TIPO_MONEDA_DOLARES){
        $('#informeMensualGastoForm #divTipoCambio').show();
        $('#informeMensualGastoForm #montoDolares').prop( "required", true );
        $('#informeMensualGastoForm #montoTipoCambio').prop( "required", true );
    }else if(_tipoMoneda == CONST_ID_PAR_TIPO_MONEDA_SOLES){
        $('#informeMensualGastoForm #divTipoCambio').hide();
        $('#informeMensualGastoForm #montoTipoCambio').val("");
        $('#informeMensualGastoForm #montoDolares').val("");
        $('#informeMensualGastoForm #montoDolares').prop( "required", false );
        $('#informeMensualGastoForm #montoTipoCambio').prop( "required", false );
    }   
});



/******************************************************************************************************* */ 
function calcularMontoSolesUpdate() {
    // Obtener los valores de los campos montoTipoCambio y montoDolares
    var montoTipoCambio = parseFloat( $('#informeMensualGastoUpdateForm #montoTipoCambio').val() )  || 0;
    var montoDolares = parseFloat( $('#informeMensualGastoUpdateForm #montoDolares').val() )  || 0;

    // Calcular el monto en Soles (multiplicando tipo de cambio por monto en dólares)
    var montoSoles = montoTipoCambio * montoDolares;

    $('#informeMensualGastoUpdateForm #montoSoles').val( montoSoles.toFixed(2) );//  Formatear con dos decimales
}

$(document).on("change", "#informeMensualGastoUpdateForm #montoTipoCambio", function() {
    console.log("change montoTipoCambio");
    calcularMontoSolesUpdate();
});

$(document).on("change", "#informeMensualGastoUpdateForm #montoDolares", function() {
    console.log("change montoDolares");
    calcularMontoSolesUpdate();
});

function editarGasto(informeGastosId, asunto){
    $('#informeMensualGastoUpdateForm #divTipoCambio').hide(); 
	
	$.ajax({
        type : 'get',
        url : urlInformes + '/informegastos/get/' + informeGastosId ,
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="../img/busy.gif"/>Cargando...</h1>' });
        },
        success : function(response) {
            var modal = new bootstrap.Modal(document.getElementById('informeMensualGastoUpdateModal'));
            modal.show();
            $("#informeMensualGastoUpdateModalTitle").text("EDITAR GASTO MENSUAL");

            var datos = response;
            var anio = sessionStorage.getItem("informeentidad.anio");
            var mes = sessionStorage.getItem("informeentidad.mes");
            $('#informeMensualGastoUpdateForm #anio').val(anio);            
            $('#informeMensualGastoUpdateForm #mes').val(obtenerNombreMes(mes));
            $('#informeMensualGastoUpdateForm #asunto').val(asunto);
            cargarSelectTipoMonedaUpdate(datos);                        

            $('#informeMensualGastoUpdateForm #montoSoles').val(datos.montoSoles);
            $('#informeMensualGastoUpdateForm #observaciones').val(datos.observaciones);

            idInformeMensualGasto = datos.informeGastosId;
        },
        error: function (error) {
            swal({
                title : "Error",
                text: 'Error al editar Gasto Mensual. Intente en unos minutos.',
                type : "error",
                confirmButtonText : "Aceptar"
            }).catch(swal.noop);
        }
    });

}


function cargarSelectTipoMonedaUpdate(datos) {
    var $selectTipoMoneda = $('#informeMensualGastoUpdateForm #ParametroIdTipoMonedaId');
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
            $('#informeMensualGastoUpdateForm #montoSoles').prop( "required", true );
            if(tipoMonedaSaved == CONST_ID_PAR_TIPO_MONEDA_DOLARES){                
                $('#informeMensualGastoUpdateForm #divTipoCambio').show();
                $('#informeMensualGastoUpdateForm #montoDolares').val(datos.montoDolares);
                $('#informeMensualGastoUpdateForm #montoTipoCambio').val(datos.tipoDeCambio);
                $('#informeMensualGastoUpdateForm #montoDolares').prop( "required", true );
                $('#informeMensualGastoUpdateForm #montoTipoCambio').prop( "required", true );
            }else if(tipoMonedaSaved == CONST_ID_PAR_TIPO_MONEDA_SOLES){
                $('#informeMensualGastoUpdateForm #montoDolares').prop( "required", false );
                $('#informeMensualGastoUpdateForm #montoTipoCambio').prop( "required", false );
            }
        }    
    });

}

$('#informeMensualGastoForm').validator().on('submit', function (e) {
    console.log("clic grabar  informe gasto.......");

    if (e.isDefaultPrevented()) {
        console.log("error de validacion.......");
        swal({
            title: "Error",
            text: "El Formulario presenta errores de validación, favor de verificar.",
            type: "error",
            confirmButtonText: "Aceptar"
        }).catch(swal.noop);

    } else {
        console.log("informeMensualGastoForm validacion ok..");
        e.preventDefault();
        var $form = $(e.target);
        main.toUpperCaseInputs();

        var payload = null;

        if( parseInt( $("#informeMensualGastoForm #ParametroIdTipoMonedaId").val() ) === CONST_ID_PAR_TIPO_MONEDA_SOLES ) {
            console.log("pago soles");
            payload = {
                "informeEntidadesId": parseInt(idInformeMensual) ,
                "parametroIdTipoMonedaId":  parseInt($("#informeMensualGastoForm #ParametroIdTipoMonedaId").val()) ,
                "parametroIdTipoGasto": parseInt( $('#informeMensualGastoForm #parametroIdTipoGasto').val() ) ,
                "montoSoles":  parseFloat($("#informeMensualGastoForm #montoSoles").val()) ,
                "montoDolares": null,
                "tipoDeCambio": null,
                "observaciones":  $("#informeMensualGastoForm #observaciones").val(),
                "usuarioCreacion": parseInt($("#informeGastosEntidadForm #hidUsuarioId").val() )
            }
        }else {
            console.log("pago dolares");
            payload = {
                "informeEntidadesId": parseInt(idInformeMensual) ,
                "parametroIdTipoMonedaId":  parseInt($("#informeMensualGastoForm #ParametroIdTipoMonedaId").val()) ,
                "parametroIdTipoGasto": parseInt( $('#informeMensualGastoForm #parametroIdTipoGasto').val() ) ,
                "montoSoles":  parseFloat($("#informeMensualGastoForm #montoSoles").val()) ,
                "montoDolares":  parseFloat($("#informeMensualGastoForm #montoDolares").val()) ,
                "tipoDeCambio":  parseFloat($("#informeMensualGastoForm #montoTipoCambio").val()) ,
                "observaciones":  $("#informeMensualGastoForm #observaciones").val(),
                "usuarioCreacion": parseInt($("#informeGastosEntidadForm #hidUsuarioId").val() )
            }
        }

        console.log("payload:");
        console.log(payload);

        $.ajax({
            type: 'post',
            beforeSend: function(){
                $("#informeMensualGastoModal").modal("hide");
                $.blockUI({ message: '<h1><img src="../img/busy.gif"/>Grabando...</h1>' });
            },
            url :  urlInformes + '/informegastos/insert',
            data: payload,
            success: function(response) {
                swal({
                    title: "&Eacute;xito",
                    text: "DATOS REGISTRADOS EXITOSAMENTE",
                    type: "success",
                    timer: 1500,
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
                //$("#informeMensualGastoUpdateModal").modal("hide");  // Cierra el modal después de la actualización
                cargarInformeGastosTable();
            },
            error: function(error) {
                $("#informeMensualGastoModal").modal("show");
                swal({
                    title: "Error",
                    text: 'Error al registrar Gasto. Intente en unos minutos. ',
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
                console.log(error);
            }
        });
        //fin ajax

    }//fin if
});


$(document).on('change', '#informeMensualGastoUpdateForm #ParametroIdTipoMonedaId', function() {
    var _tipoMoneda = $("#informeMensualGastoUpdateForm #ParametroIdTipoMonedaId").val();
    console.log("select _tipoMoneda:" + _tipoMoneda);
    $('#informeMensualGastoUpdateForm #montoSoles').prop( "required", true );
    if(_tipoMoneda == CONST_ID_PAR_TIPO_MONEDA_DOLARES){
        $('#informeMensualGastoUpdateForm #divTipoCambio').show();
        $('#informeMensualGastoUpdateForm #montoDolares').prop( "required", true );
        $('#informeMensualGastoUpdateForm #montoTipoCambio').prop( "required", true );
    }else if(_tipoMoneda == CONST_ID_PAR_TIPO_MONEDA_SOLES){
        $('#informeMensualGastoUpdateForm #divTipoCambio').hide();
        $('#informeMensualGastoUpdateForm #montoTipoCambio').val("");
        $('#informeMensualGastoUpdateForm #montoDolares').val("");
        $('#informeMensualGastoUpdateForm #montoDolares').prop( "required", false );
        $('#informeMensualGastoUpdateForm #montoTipoCambio').prop( "required", false );
    }   
});

$('#informeMensualGastoUpdateForm').validator().on('submit', function (e) {
    console.log("clic grabar update informe gasto......." + idInformeMensualGasto);

    if (e.isDefaultPrevented()) {
        console.log("error de validacion.......");
        swal({
            title: "Error",
            text: "El Formulario presenta errores de validación, favor de verificar.",
            type: "error",
            confirmButtonText: "Aceptar"
        }).catch(swal.noop);

    } else {
        console.log("informeMensualGastoUpdateForm validacion ok..");
        e.preventDefault();
        var $form = $(e.target);
        main.toUpperCaseInputs();  

        var payload = null;

        if( parseInt( $("#informeMensualGastoUpdateForm #ParametroIdTipoMonedaId").val() ) === CONST_ID_PAR_TIPO_MONEDA_SOLES ) {
            console.log("pago soles");  
            payload = {                
                "parametroIdTipoMonedaId":  parseInt($("#informeMensualGastoUpdateForm #ParametroIdTipoMonedaId").val()) ,
                "montoSoles":  parseFloat($("#informeMensualGastoUpdateForm #montoSoles").val()) ,
				"montoDolares": 0,
				"tipoDeCambio": 0,
                "observaciones":  $("#informeMensualGastoUpdateForm #observaciones").val(),
                "usuarioModificacion": parseInt($("#informeGastosEntidadForm #hidUsuarioId").val() )
            }
        }else {
            console.log("pago dolares"); 
            payload = {               
                "parametroIdTipoMonedaId":  parseInt($("#informeMensualGastoUpdateForm #ParametroIdTipoMonedaId").val()) ,
               "montoSoles":  parseFloat($("#informeMensualGastoUpdateForm #montoSoles").val()) ,
                "montoDolares":  parseFloat($("#informeMensualGastoUpdateForm #montoDolares").val()) ,            
                "tipoDeCambio":  parseFloat($("#informeMensualGastoUpdateForm #montoTipoCambio").val()) , 
                "observaciones":  $("#informeMensualGastoUpdateForm #observaciones").val(),
                "usuarioModificacion": parseInt($("#informeGastosEntidadForm #hidUsuarioId").val() )
            }
        }

        console.log("payload:");
        console.log(payload);

        $.ajax({
            type: 'post',
            beforeSend: function(){
                $("#informeMensualGastoUpdateModal").modal("hide");
                $.blockUI({ message: '<h1><img src="../img/busy.gif"/>Grabando...</h1>' });
            },
            url :  urlInformes + '/informegastos/update/' + idInformeMensualGasto,
            data: payload,
            success: function(response) {                
                    swal({
                        title: "&Eacute;xito",
                        text: "DATOS REGISTRADOS EXITOSAMENTE",
                        type: "success",
                        timer: 1500,
                        confirmButtonText: "Aceptar"
                    }).catch(swal.noop);
                    //$("#informeMensualGastoUpdateModal").modal("hide");  // Cierra el modal después de la actualización
                    cargarInformeGastosTable();                                                      
            },
            error: function(error) {
                $("#informeMensualGastoUpdateModal").modal("show");
                swal({
                    title: "Error",
                    text: 'Error al actualizar Gasto. Intente en unos minutos. ',
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
                console.log(error);
            }
        });
        //fin ajax

    }//fin if
});

$("#btnirIngresos").click(function() {
    window.location.href = contextPath + 'informes/ingresos';
});

$("#btnirDocumentos").click(function() {
    window.location.href = contextPath + 'informes/documentos';
});