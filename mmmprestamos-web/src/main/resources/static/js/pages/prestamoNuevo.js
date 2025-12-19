var urlApiParametros;
var urlApiPrestamos;

$(document).ready(function() {
    console.log("pretamo nuevp ready....");
    $('[data-toggle="tooltip"]').tooltip();

    urlApiParametros =  $('#prestamoForm #hidUrlPrestamos').val();
    urlApiPrestamos =  $('#prestamoForm #hidUrlPrestamos').val();
    
    //$.blockUI({ message: '<h1><img src="../img/loading.gif" />Cargando...</h1>' });
    cargarSelects();
    cargarBancos();
    cargarZonas();
    cargarDocAdjuntos();
    cargarRepresentantes();
    prestamoFormSettings(-1);

    $('#prestamoForm #divMontoSoles').hide();
    $('#prestamoForm #divTipoCambio').hide();
    $('#prestamoForm #divBanco').hide();
    $('#prestamoForm #divCompraDeuda').hide();
    $('#prestamoForm #divAddRepresentante').hide();
    $('#prestamoForm #divRepresentantesTable').hide();
    //$.unblockUI();
    $(document).ajaxStop($.unblockUI);

});

//******************************************************************************** */
function cargarSelects() {
    var $fondoPrestamo = $('#prestamoForm #fondoPrestamo'); // Select element for Codigo 001
    var $tipoPrestamo = $('#prestamoForm #tipoPrestamo'); // Select element for Codigo 002
    var $parametroIdTipoMoneda = $('#prestamoForm #parametroIdTipoMoneda'); // Select element for Codigo 004

    // Clear the previous options in each select
    $fondoPrestamo.empty().append('<option value="">- SELECCIONAR -</option>');
    $tipoPrestamo.empty().append('<option value="">- SELECCIONAR -</option>');
    $parametroIdTipoMoneda.empty().append('<option value="">- SELECCIONAR -</option>');

    // AJAX call to fetch data
    $.ajax({
        type: 'get',
        url: urlApiParametros + "/parametros/list/get/between?codigoini=001&codigofin=004",        
        success: function(response) {
            response.forEach(function(item) {
                // Check the Codigo field and append the option to the respective select
                if (item.Codigo === '001') {
                    $fondoPrestamo.append('<option value="' + item.ParametroId + '">' + item.Descripcion + '</option>');
                } else if (item.Codigo === '002') {
                    $tipoPrestamo.append('<option value="' + item.ParametroId + '">' + item.Descripcion + '</option>');
                } else if (item.Codigo === '004') {
                    $parametroIdTipoMoneda.append('<option value="' + item.ParametroId + '">' + item.Descripcion + '</option>');
                }
            });
        },
        error: function(err) {
            console.error('Error fetching data: ', err);
        }
    });
}

function cargarBancos() {
      console.log("cargarBancos");
      var $bancos = $('#prestamoForm #banco');      
      $bancos.empty().append('<option value="">- SELECCIONAR -</option>');
      $.ajax({
        type: 'get',        
        url: urlApiParametros + "/bancos/list/get/active",        
        success: function(response) {
            console.log("response=");
            console.log(response);
            response.forEach(function(item) {
                $bancos.append('<option value="' + item.BancoId + '">' + item.Nombre + '</option>');
            });
        },
        error: function(err) {
            console.error('Error fetching data: ', err);
        }
      });
}

function cargarZonas() {
    var filZona = $('#prestamoForm #zona');
    filZona.empty().append('<option value="">- SELECCIONAR -</option>');
    $.ajax({
        type: 'get',
        beforeSend: function () {
            $.blockUI({message: '<h1><img src="../img/busy.gif"/></h1>'});
        },
        url: urlApiPrestamos + "/iglesias/get/lista/zonas",
        success: function(response) {
            response.forEach(function(item) {
                filZona.append('<option value="' + item.ZonaId + '">' + item.ZONA + '</option>');
            });
        },
        error: function(err) {
            console.error('Error fetching data from zonas: ', err);
        }
    });
}

$(document).on('change', '#prestamoForm #zona', function() {
    var zonaId = $(this).val();

    var iglesiaSelect = $('#prestamoForm #congregacion');
    iglesiaSelect.empty();
    iglesiaSelect.append('<option value="">- SELECCIONAR -</option>');
    var url = urlApiPrestamos + "/iglesias/get/lista/byzona/" + zonaId;
    console.log("url=" + url);

    $.ajax({
        type: 'get',
        url: url,
        beforeSend: function(){
            console.log("beforeSend");
            $.blockUI({ message: '<h1><img src="../img/busy.gif" />Cargando...</h1>' });
        },
        success: function(response) {
            console.log("response change zona=====");
            console.log(response);
            response.forEach(function(item, i) {
                iglesiaSelect.append('<option value="' + item.CongregacionId + '">' + item.Nombre + '</option>');
            });
        }
    });

});


$(document).on('change', '#prestamoForm #congregacion', function() {
    var $filIglesia = $(this).val();
    var $filSolicitante = $('#prestamoForm #solicitantePrestamo');

    if($filIglesia === ""){
        $filSolicitante.val("");
    }else {
        var url = urlApiPrestamos + '/iglesias/get/responsable/'+ $filIglesia;
        console.log("url=" + url);
        $.ajax({
            type: 'get',
            url: url,
            beforeSend: function(){
                console.log("beforeSend");
                $.blockUI({ message: '<h1><img src="../img/busy.gif" />Cargando...</h1>' });
            },
            success: function(response) {
                console.log("response change iglesia=====");
                console.log(response);
                $('#prestamoForm #hidSolicitantePrestamoId').val(response.PastorId);
                $filSolicitante.val(response.PASTOR);
            }
        });
    }



});

//***************************************************************************************************************
$(document).on('change', '#prestamoForm #parametroIdTipoMoneda', function() {
    console.log("change parametroIdTipoMoneda");
    var codigoMoneda = $(this).val();
    if (codigoMoneda == "") {
        $('#prestamoForm #divMontoSoles').hide();
        $('#prestamoForm #divTipoCambio').hide();
    } else if (codigoMoneda == CONST_ID_PAR_TIPO_MONEDA_SOLES) {
        $('#prestamoForm #divMontoSoles').show();
        $('#prestamoForm #divTipoCambio').hide();
        $("#prestamoForm #montoDolares").val("");
        $("#prestamoForm #tipoCambio").val("");
        $("#prestamoForm #montoSoles").prop('disabled', false);
        $('#prestamoForm').bootstrapValidator('enableFieldValidators', 'tipoCambio', false);
        $('#prestamoForm').bootstrapValidator('enableFieldValidators', 'montoDolares', false);        
    }else if(codigoMoneda == CONST_ID_PAR_TIPO_MONEDA_DOLARES ){
        $('#prestamoForm #divMontoSoles').show();
        $('#prestamoForm #divTipoCambio').show();
        $("#prestamoForm #montoSoles").val("");
        $("#prestamoForm #montoSoles").prop('disabled', true);
        $('#prestamoForm').bootstrapValidator('enableFieldValidators', 'tipoCambio', true);
        $('#prestamoForm').bootstrapValidator('enableFieldValidators', 'montoDolares', true);
    }

    $('#prestamoForm').bootstrapValidator('revalidateField', 'parametroIdTipoMoneda');

} );

$(document).on('change', '#prestamoForm #fondoPrestamo', function() {
    console.log("change fondoPrestamo");
    console.log("val fechaDesembolsoDesc:" + $('#prestamoForm #fechaDesembolsoDesc').val());    
    var fondoPrestamo = $(this).val();
    if (fondoPrestamo == "") {        
    } else if (fondoPrestamo == CONST_ID_PAR_FONDO_PRESTAMO_BANCARIO) {
        $('#prestamoForm #divBanco').show();
        //$('#prestamoForm #divCompraDeuda').show();
        $('#prestamoForm').bootstrapValidator('enableFieldValidators', 'banco', true);
    }else if(fondoPrestamo == CONST_ID_PAR_FONDO_PRESTAMO_FN ){
        $('#prestamoForm #divBanco').hide();
        //$('#prestamoForm #divCompraDeuda').hide();
        $('#prestamoForm #banco').val("");
        $('#prestamoForm').bootstrapValidator('enableFieldValidators', 'banco', false);
    }
    // Revalida el formulario
    $('#prestamoForm').bootstrapValidator('revalidateField', 'fondoPrestamo');
} );


$(document).on('change', '#prestamoForm #tipoPrestamo', function() {
    console.log("change fondoPrestamo");
    var tipoPrestamo = $(this).val();          
    if (tipoPrestamo == CONST_ID_PAR_TIPO_PREST_CONGREGACION) {
        $('#prestamoForm #divAddRepresentante').show();
        $('#prestamoForm #divRepresentantesTable').show();
    }else if(tipoPrestamo == CONST_ID_PAR_TIPO_PREST_PERSONAL ){        
        $('#prestamoForm #divAddRepresentante').hide();
        $('#prestamoForm #divRepresentantesTable').hide();
    }    
} );


$(document).on('change', '#prestamoForm #chkCompraDeuda', function() {
    console.log("change chkCompraDeuda ..")
    
    if ($(this).is(':checked')) {  
        console.log("change chkCompraDeuda");     
        document.getElementById("chkCompraDeuda").checked = false;
        document.getElementById("chkCompraDeuda").click();
        swal({
            title : "Error",
            text: 'Debe registrar primero el PRESTAMO ',
            type : "error",
            confirmButtonText : "Aceptar"
        }).catch(swal.noop);            
   
    } 
});

$(document).on('change', '#prestamoForm #montoDolares', function() {
  calcularMontoSoles();
});

$(document).on('change', '#prestamoForm #tipoCambio', function() {
  calcularMontoSoles();
});

function calcularMontoSoles(){
  var montoDolares = parseFloat($("#prestamoForm #montoDolares").val());
  var tipoCambio = parseFloat($("#prestamoForm #tipoCambio").val());

  if(isNaN(montoDolares)){
    montoDolares = 0;
  }
  
  if(isNaN(tipoCambio)){
    tipoCambio = 0;
  }

  var montoSoles = montoDolares * tipoCambio;
  $("#prestamoForm #montoSoles").val(montoSoles.toFixed(2));

}
/**************************************************************************** */

$("#btnAgregarRepresentante").click(function() {
    swal({
        title : "Error",
        text: 'Debe registrar primero el PRESTAMO ',
        type : "error",
        confirmButtonText : "Aceptar"
    }).catch(swal.noop);
});

$("#btnAgregarAdjunto").click(function() {
    swal({
        title : "Error",
        text: 'Debe registrar primero el PRESTAMO ',
        type : "error",
        confirmButtonText : "Aceptar"
    }).catch(swal.noop);
});


$("#regresarBtn").click(function() {
    window.location.href = contextPath + 'prestamos';
});


$("#btnCancelar").click(function() {
  window.location.href = contextPath + 'prestamos';
});

/********************************************************************************* */
function cargarDocAdjuntos(){  
    
    const dataSet = [
       
    ]
        
    var table = $('#documentosAdjuntosTable').DataTable({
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
                "sFirst":    "Primero",
                "sLast":     "Ultimo",
                "sNext":     "Siguiente",
                "sPrevious": "Anterior"
            }
        },
        scrollX : true,
        responsive: true,
        data : dataSet,        
        pageLength: 10,
        bDestroy: true,
        bFilter: false,
        bLengthChange: false,        
        columns: [
            { "title" : "N°",
                "width" : "40px",
                "data": "numItem",
                "orderable": false
            },
            { "title" : "TIPO", "width" : "70px", "data": "tipo", "orderable": false },            
            { "title" : "FORMATO", "width" : "50px", "data": "formato", "orderable": false },
            { "title" : "REGISTRADO POR", "width" : "120px", "data": "registradoPor", "orderable": false },
            {
                "title": "OPCIONES",
                "class": '',
                "width": "110px",
                "orderable": false,
                "data": null
                /*
                "render" : function (data, type, row) {
                    var estadoReq = $('#requerimientoEditForm #hidEstadoReq').val();
                    if (estadoReq == CONST_COD_PAR_EST_REQ_FIN || estadoReq ==CONST_COD_PAR_EST_REQ_CAN) {
                        return '<a class="preVisualizarAdjButton btn btn-outline-info btn-xs"  onclick="previsualizarArchivoAdjunto(\''+data.requerimientoAdjuntosId +'\', \''+data.formato + '\', \''+data.nombreArchivo +'\', \''+ data.nombreServer +'\')" role="button" data-toggle="tooltip" title="Vista Previa"><i class="fas fa-eye"></i></a>'
                            +
                            '&nbsp;' +
                            '<a class="descargarAdjButton btn btn-outline-info btn-xs"  onclick="descargarArchivoAdjunto(\''+data.nombreServer +'\', \''+data.nombreArchivo +'\')" role="button" data-toggle="tooltip" title="Descargar"><i class="fas fa-download"></i></a>';
                    }else {
                        return '<a class="preVisualizarAdjButton btn btn-outline-info btn-xs"  onclick="previsualizarArchivoAdjunto(\''+data.requerimientoAdjuntosId +'\', \''+data.formato + '\', \''+data.nombreArchivo +'\', \''+ data.nombreServer +'\')" role="button" data-toggle="tooltip" title="Vista Previa"><i class="fas fa-eye"></i></a>'
                            + '&nbsp;' +
                            '<a class="editarReqAdjButton btn btn-outline-info btn-xs"  onclick="editarRequerimientoAdjunto(\''+ data.requerimientoAdjuntosId + '\')" role="button"  data-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i></a>'
                            +
                            '&nbsp;' +
                            '<a class="eliminarReqAdjButton btn btn-outline-info btn-xs" onclick="eliminarRequerimientoAdjunto(\''+ data.requerimientoAdjuntosId +'\', \''+data.nombreServer +'\')" role="button" data-toggle="tooltip" title="Eliminar"><i class="fas fa-trash"></i></a>'
                            + '&nbsp;' +
                            '<a class="descargarAdjButton btn btn-outline-info btn-xs"  onclick="descargarArchivoAdjunto(\''+data.nombreServer +'\', \''+data.nombreArchivo +'\')" role="button" data-toggle="tooltip" title="Descargar"><i class="fas fa-download"></i></a>';
                    }

                }
                */

            }
        ]
    });
}

function cargarRepresentantes(){
    const dataSet = [];
    var table = $('#representantesTable').DataTable({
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
                "sFirst":    "Primero",
                "sLast":     "Ultimo",
                "sNext":     "Siguiente",
                "sPrevious": "Anterior"
            }
        },
        scrollX : true,
        responsive: true,
        data : dataSet,        
        pageLength: 10,
        bDestroy: true,
        bFilter: false,
        bLengthChange: false,
        columns: [
            { "title" : "N°",
                "width" : "40px",
                "data": "numItem",
                "orderable": false
            },
            { "title" : "NOMBRES Y APELLIDOS", "width" : "150px", "data": "nombre", "orderable": false },
            { "title" : "TELEFONO", "width" : "90px", "data": "tel", "orderable": false },
            { "title" : "CORREO", "width" : "120px", "data": "apellidoMaterno", "orderable": false },
            { "title" : "ES ACTUAL", "width" : "70px", "data": "actual", "orderable": false },            
            { "title" : "FECHA INICIO", "width" : "90px", "data": "actual", "orderable": false },            
            { "title" : "FECHA FIN", "width" : "90px", "data": "actual", "orderable": false },
            { "title" : "OPCIONES", "width" : "80px", "data": "actual", "orderable": false }
        ]
    });

}
      
/************************************************************************************/
function prestamoFormSettings(id) {
    console.log("prestamoFormSettings");
    if ($('#prestamoForm').data('bootstrapValidator')) {
        console.log("bootstrapValidator ya existe, destruyendo...");
        $('#prestamoForm').bootstrapValidator('destroy');
    }
    $("#prestamoForm").bootstrapValidator({
      feedbackIcons: {
        valid : 'glyphicon glyphicon-ok',
        invalid : 'glyphicon glyphicon-remove',
        validating : 'glyphicon glyphicon-refresh'
      },
      fields: {
        // Validation for 'fechaDesembolsoDesc'
        'fechaDesembolsoDesc' : {
          validators: {
            notEmpty: {
              message: 'La fecha de desembolso es requerida.'
            }
          }
        },
  
        // Validation for 'fondoPrestamo'
        'fondoPrestamo' : {
          validators: {
            notEmpty: {
              message: 'Seleccione un fondo de préstamo.'
            }
          }
        },
  
        // Validation for 'tipoPrestamo'
        'tipoPrestamo' : {
          validators: {
              notEmpty: {
                message: 'Seleccione un tipo de préstamo.'
              }
          }
        },
  
        // Validation for 'banco'
        'banco' : {
          validators: {
            notEmpty: {
              message: 'Seleccione un banco.'
            }
          }
        },
  
        // Validation for 'parametroIdTipoMoneda'
        'parametroIdTipoMoneda' : {
          validators: {
            notEmpty: {
              message: 'Seleccione una moneda.'
            }
          }
        },
  
        // Validation for 'tipoCambio'
        'tipoCambio' : {
          validators: {
            notEmpty: {
              message: 'El tipo de cambio es requerido.'
            },
            numeric: {
              message: 'El tipo de cambio debe ser un número.'
            },
            greaterThan: {
              value: 0,
              message: 'El tipo de cambio debe ser mayor que cero.'
            }
          }
        },
  
        // Validation for 'montoDolares'
        'montoDolares' : {
          validators: {
            notEmpty: {
              message: 'El monto en dólares es requerido.'
            },
            numeric: {
              message: 'El monto en dólares debe ser un número.'
            },
            greaterThan: {
              value: 0,
              message: 'El monto en dólares debe ser mayor que cero.'
            }
          }
        },
  
        // Validation for 'montoSoles'
        'montoSoles' : {
          validators: {
            notEmpty: {
              message: 'El monto en soles es requerido.'
            },
            numeric: {
              message: 'El monto en soles debe ser un número.'
            },
            greaterThan: {
              value: 0,
              message: 'El monto en soles debe ser mayor que cero.'
            }
          }
        },
  
        // Validation for 'motivo'
        'motivo' : {
          validators: {
            notEmpty: {
              message: 'El motivo es requerido.'
            },
            stringLength: {
              max: 500,
              message: 'El motivo no puede exceder los 500 caracteres.'
            }
          }
        },
  
        // Validation for 'zona'
        'zona' : {
          validators: {
            notEmpty: {
              message: 'Seleccione una zona.'
            }
          }
        },
  
        // Validation for 'congregacion'
        'congregacion' : {
          validators: {
            notEmpty: {
              message: 'Seleccione una congregación.'
            }
          }
        },
  
        // Validation for 'correo'
        correo: {
          validators: {
            notEmpty: {
              message: 'El correo electrónico es requerido.'
            },
            emailAddress: {
              message: 'El correo electrónico no es válido.'
            }
          }
        },
  
        // Validation for 'telefono'
        telefono: {
          validators: {
            notEmpty: {
              message: 'El teléfono es requerido.'
            },
            regexp: {
              regexp: /^[0-9]{7,15}$/,
              message: 'El teléfono no es válido.'
            }
          }
        },
  
        // Validation for 'nombresApellidosContacto'
        nombresApellidosContacto: {
          validators: {
            notEmpty: {
              message: 'El nombre y apellido del contacto son requeridos.'
            }
          }
        },
  
        // Validation for 'telefonoContacto'
        telefonoContacto: {
          validators: {
            notEmpty: {
              message: 'El teléfono del contacto es requerido.'
            },
            regexp: {
              regexp: /^[0-9]{7,15}$/,
              message: 'El teléfono no es válido.'
            }
          }
        }
      }
    }).on('success.form.bv', function(e, data) {
        console.log("validacion de campos ok");        
        e.preventDefault();
        var $form = $(e.target);
        main.toUpperCaseInputs();

        console.log($('#prestamoForm #banco').val());
        var BancoId;
        var tipoCambio;
        var montoDolares;

        if($('#prestamoForm #banco').val()===""){
            BancoId = null;
        }else{
            BancoId = parseInt($('#prestamoForm #banco').val());
        }

        if($('#prestamoForm #tipoCambio').val()===""){
            tipoCambio = null;
        }else{
            tipoCambio = parseFloat($('#prestamoForm #tipoCambio').val());
        }

        if($('#prestamoForm #montoDolares').val()===""){
            montoDolares = null;
        }else{
            montoDolares = parseFloat($('#prestamoForm #montoDolares').val());
        }
        var payload = {    
            "UsuarioPrestamoId": -1,
            "ParametroIdEstadoPrestamoId": CONST_ID_PAR_ESTADO_PRESTAMO_NUEVO,
            "BancoId": BancoId ,
            "FechaDesembolso": $('#prestamoForm #fechaDesembolsoDesc').val(),
            "ParametroIdFondoPrestamoId": parseInt($('#prestamoForm #fondoPrestamo').val()),
            "ParametroIdTipoPrestamoId": parseInt($('#prestamoForm #tipoPrestamo').val()),
            "ParametroIdTipoMonedaId": parseInt($('#prestamoForm #parametroIdTipoMoneda').val()),
            "TipoDeCambio": tipoCambio,
            "Precio": parseFloat(parseFloat( $('#prestamoForm #montoSoles').val() ).toFixed(2)),
            "PrecioDolares": montoDolares ,
            "Motivo": $('#prestamoForm #motivo').val(),
            "ZonaId": parseInt($('#prestamoForm #zona').val()),
            "CongregacionId": parseInt($('#prestamoForm #congregacion').val()),
            "SolicitantePastorId": parseInt($('#prestamoForm #hidSolicitantePrestamoId').val()),
            "SolicitanteCorreo": $('#prestamoForm #correo').val(),
            "SolicitanteCelular": $('#prestamoForm #telefono').val(),
            "PersonaContactoNombres": $('#prestamoForm #nombresApellidosContacto').val(),
            "PersonaContactoCelular": $('#prestamoForm #telefonoContacto').val(),
            "CompraDeuda": 0,
            "UsuarioCreacion": parseInt($('#prestamoForm #hidUsuarioId').val())
        }


        var tipoPrestamo = $('#prestamoForm #tipoPrestamo').val();
        if (tipoPrestamo == CONST_ID_PAR_TIPO_PREST_CONGREGACION) {
            var usuarioDto = {
                "zonaId": parseInt($('#prestamoForm #zona').val()),
                "congregacionId": parseInt($('#prestamoForm #congregacion').val())
            };
            console.log("usuarioDto: congregacion....");
            console.log(usuarioDto);
        }else if (tipoPrestamo == CONST_ID_PAR_TIPO_PREST_PERSONAL) {
            var usuarioDto = {
                "zonaId": parseInt($('#prestamoForm #zona').val()),
                "congregacionId": parseInt($('#prestamoForm #congregacion').val()),
                "personaId": parseInt($('#prestamoForm #hidSolicitantePrestamoId').val())
            };
            console.log("usuarioDto: persona....");
            console.log(usuarioDto);
        }

        //valida si usuario Congrracion o Persona esta registrado
        $.ajax({
            type: "post",
            url: contextPath + "prestamos/countUser/byTipoCliente",
            contentType: "application/json",
            beforeSend: function () {
                $.blockUI({message: '<h1><img src="../img/busy.gif"/>Grabando...</h1>'});
            },
            data: JSON.stringify(usuarioDto),
            success: function(response) {
                console.log(response);
                if (response.status === "SUCCESS") {
                    if(response.data == 0){
                        swal({
                            title: "Error",
                            text: 'Es necesario registrar el usuario del Sistema para la Zona, Congregación y/o Persona ingresadas.',
                            type: "error",
                            confirmButtonText: "Aceptar"
                        }).catch(swal.noop);
                    }else {
                        //realiza la grabacion de datos del prestamos
                        console.log("invocando grabacion de datos...")
                        payload.UsuarioPrestamoId = response.data;
                        console.log("payload: insert....");
                        console.log(payload);

                        $.ajax({
                            type: $form.attr('method'),
                            beforeSend: function () {
                                $.blockUI({message: '<h1><img src="../img/busy.gif"/>Grabando...</h1>'});
                            },
                            url: urlApiPrestamos + "/prestamos/insert",
                            data: payload,
                            success: function (response) {
                                swal({
                                    title: "&Eacute;xito",
                                    text: "DATOS REGISTRADOS EXITOSAMENTE",
                                    type: "success",
                                    timer: 2500,
                                    confirmButtonText: "Aceptar"
                                }).catch(swal.noop);
                                window.location.href = contextPath + 'prestamos';
                            },
                            error: function(error) {
                                console.log("error al grabar datos de prestamo", error);
                                swal({
                                    title: "Error",
                                    text: 'Error al grabar datos de Préstamo. Intente en unos minutos.',
                                    type: "error",
                                    confirmButtonText: "Aceptar"
                                }).catch(swal.noop);
                            }
                        });
                        //end ajax
                    }

                }
            },
            error: function(xhr, status, error) {
                console.error("Error en la petición:", error);
                swal({
                    title: "Error",
                    text: 'Error al grabar datos de Préstamo. Intente en unos minutos.',
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
            }
        });

    }); //end validator
  
   
}//end prestamoFormSettings


$('#chkCompraDeuda').change(function() {
  console.log("change chkCompraDeuda ..");
  //mostrar mensaje el prestamo debe estar con estado en proceso
  swal({
      title : "Error",
      text: 'El PRÉSTAMO debe contar con cuotas pagadas para poder registrar la compra de deuda.',
      type : "error",
      confirmButtonText : "Aceptar"
  }).catch(swal.noop);

  
});