var requerimientoItemsTable;
var requerimientoAdjuntosTable;


$(document).ready(function() {
    console.log("ready....");
    $('[data-toggle="tooltip"]').tooltip();
    $(document).ajaxStop($.unblockUI);

    $.blockUI({ message: '<h1><img src="img/busy.gif" />Cargando...</h1>' });
    var puedeVerOtrasAreas = sessionStorage.getItem("usuario.PuedeVerOtrasAreas");
    var AreaId = sessionStorage.getItem("usuario.AreaId");
    console.log("AreaId...." + AreaId);
    var nombresUsuario = sessionStorage.getItem("usuario.Nombres");
    console.log("nombresUsuario...." + nombresUsuario);

    cargarSelectAreas(puedeVerOtrasAreas, AreaId);
    $('#requerimientoForm #solicitante').val(nombresUsuario);

    var $selectAreaId = $('#requerimientoForm #areaId');
    $selectAreaId.change();
    
    requerimientoFormSettings();
    //assign values
    var usuarioId = sessionStorage.getItem("usuario.Id");
    $('#requerimientoForm #hidUsuarioId').val(usuarioId);

    cargarReqItemsNuevo();
    cargarReqAdjuntosNuevo();
    $.unblockUI();

});


$(document).on('change', '#requerimientoForm #areaId', function() {
    var _areaId = sessionStorage.getItem("usuario.AreaId");
    console.log("cargando responsable _areaId:" + _areaId);
    $.ajax({
        type: 'get',
        url: urlApiMantenimiento + "/mantenimiento/areas/"+_areaId,
        success: function(response) {
            console.log(response);
            datosArea = response.data;
            $("#requerimientoForm #responsable").val(datosArea.Responsable);
        }
    });
});

$("#btnCancelar").click(function() {
    window.location.href = contextPath + 'requerimientos';
});

$("#regresarBtn").click(function() {
    window.location.href = contextPath + 'requerimientos';
});
//**********************************************************************************************************************
function cargarSelectAreas(puedeVerOtrasAreas, areaId){
    var $selectAreaId = $('#requerimientoForm #areaId');
    $selectAreaId.empty();
    $selectAreaId.append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: urlApiMantenimiento + "/mantenimiento/areas/get/list",
        success: function(response) {
            response.data.forEach(function(d, i) {
                if(d.AreaId == areaId){
                    $selectAreaId.append('<option value="'+d.AreaId+'" selected>'+d.Nombre+'</option>');
                    $('#requerimientoForm #hidAreaId').val(areaId);
                }else {
                    $selectAreaId.append('<option value="'+d.AreaId+'">'+d.Nombre+'</option>');
                }
            });
        }


    });

    //if(puedeVerOtrasAreas == "0"){
    //deshabilitar
    $selectAreaId.prop( "disabled", true );

}


$("#btnAgregarItem").click(function() {
    var idReq = $("#requerimientoForm #hidRequerimientoId").val();
    console.log("agregarItem..");
    console.log(idReq);
    if(idReq == null || idReq == "" ){
        swal({
             title : "Error",
             text: 'Debe registrar primero los datos del Requerimiento',
             type : "error",
             confirmButtonText : "Aceptar"
        }).catch(swal.noop);

    }else {
       /*
        $("#areaModalTitle").text("AGREGAR AREA");
        $("#areaModal").modal("show");
        $('#areaForm').bootstrapValidator("resetForm",true);

        */
    }

});



$("#btnAgregarAdjunto").click(function() {
    var idReq = $("#requerimientoForm #hidRequerimientoId").val();
    console.log("btnAgregarAdjunto..");
    console.log(idReq);
    if(idReq == null || idReq == "" ){
        swal({
            title : "Error",
            text: 'Debe registrar primero los datos del Requerimiento',
            type : "error",
            confirmButtonText : "Aceptar"
        }).catch(swal.noop);

    }else {
        /*
         $("#areaModalTitle").text("AGREGAR AREA");
         $("#areaModal").modal("show");
         $('#areaForm').bootstrapValidator("resetForm",true);

         */
    }

});

//****************************************************************
function requerimientoFormSettings() {
    $("#requerimientoForm").bootstrapValidator({
        feedbackIcons : {
            valid : 'glyphicon glyphicon-ok',
            invalid : 'glyphicon glyphicon-remove',
            validating : 'glyphicon glyphicon-refresh'
        },
        fields : {
            'parametroIdTipoRequerimientoId' : {
                validators : {
                    notEmpty : {
                        message : 'El campo Tipo de Requerimiento es obligatorio'
                    }                    
                }
            },
            'motivo' : {
                validators : {
                    notEmpty : {                        
                        message : 'El campo Motivo de Solicitud es obligatorio'
                    },
                    stringLength : {
                        max : 200,
                        message : 'El campo Motivo de Solicitud es m\u00E1ximo 200 caracteres'
                    }
                }
            },
            'asunto' : { 
                validators : {
                    notEmpty : {
                        message : 'El campo Asunto del Requerimiento es obligatorio'
                    },
                    stringLength : {
                        max : 200,
                        message : 'El campo Asunto del Requerimiento es m\u00E1ximo 200 caracteres'
                    }                                     
                }
            },
            'parametroIdMedioPagoId' : {
               validators : {
                    notEmpty : {
                        message : 'El campo Medio de Pago es obligatorio'
                    }                                                       
                }
            },
            'parametroIdTipoMonedaId' : {
                validators : {
                    notEmpty : {
                        message : 'El campo Tipo de Moneda es obligatorio'
                    }
                }
            },
            'cuentaBancaria' : {
                validators : {
                    stringLength : {
                        max : 20,
                        message : 'El campo Cuenta Bancaria es m\u00E1ximo 20 caracteres'
                    }
                }
            },
            'montoTotal' : {
                validators : {
                    notEmpty : {
                        message : 'El campo Monto Total es obligatorio'
                    },
                    stringLength : {
                        max : 12,
                        message : 'El campo Monto Total es m\u00E1ximo 12 caracteres'
                    }
                }
            },
            'razonSocialPersonaNatural' : {
                validators : {
                    notEmpty : {
                        message : 'El campo Razon Social o Persona Natural es obligatorio'
                    },
                    stringLength : {
                        max : 200,
                        message : 'El campo Razon Social o Persona Natural es m\u00E1ximo 200 caracteres'
                    }
                }
            },
            'parametroIdTipoDocumentoId' : {
                validators : {
                    notEmpty : {
                        message : 'El Tipo de Documento es obligatorio'
                    }
                }
            },
            'numeroDocumento' : {
                validators : {
					notEmpty : {
						message : 'El campo Numero de Documento es obligatorio'	
					},
                    stringLength : {
                        max : 200,
                        message : 'El N&uacute;mero de Documento es m\u00E1ximo 200 caracteres'
                    }                    
                }
            },
            'email' : {
				validators : {
					notEmpty : {
						message : 'El campo Email es obligatorio'	
					},
                    stringLength : {
                        max : 200,
                        message : 'El Email es m\u00E1ximo 200 caracteres'
                    }
                 }                       
			},
			'contacto' : {
				validators : {
					notEmpty : {
						message : 'El campo Contacto es obligatorio'	
					},
                    stringLength : {
                        max : 200,
                        message : 'El Contacto es m\u00E1ximo 200 caracteres'
                    }
                 }                       
			},
			'celular' : {
				validators : {
					notEmpty : {
						message : 'El campo Celular es obligatorio'	
					},
                    stringLength : {
                        max : 9,
                        message : 'El Celular es m\u00E1ximo 9 caracteres'
                    }
                 }                       
			},
			'direccion' : {
				validators : {
					notEmpty : {
						message : 'El campo Direcci\u00F3n es obligatorio'	
					},
                    stringLength : {
                        max : 200,
                        message : 'La Direcci\u00F3n es m\u00E1ximo 200 caracteres'
                    }
                 }                       
			}
						
        }
    })
        .on('success.form.bv', function(e, data) {
            e.preventDefault();
            var $form = $(e.target);
            main.toUpperCaseInputs();
            $.ajax({
                type : $form.attr('method'),
                url : $form.attr('action'),
                data : $form.serialize(),
                success : function(response) {
                    if (response.status == 'SUCCESS') {
                        swal({
                            title : "&Eacute;xito",
                            text: response.message,
                            type : "success",
                            timer : 3000,
                            confirmButtonText : "Aceptar"
                        }).catch(swal.noop);
                        var req = response.data;
                        console.log("req:");
                        console.log(req);
                        var solicitante = $('#requerimientoForm #solicitante').val();
                        sessionStorage.setItem("req.Solicitante", solicitante );
                        window.location.href = contextPath + 'requerimientos/edit/' + req.requerimientoId;
                    } else if (response.status == 'ERROR') {
                        swal({
                            title : "Error",
                            text: 'Error al grabar: ' + response.message,
                            type : "error",
                            confirmButtonText : "Aceptar"
                        }).catch(swal.noop);
                        console.log(response);
                    }
                }
            });
        });

}

//****************************************LISTADOS ************************************************//
function cargarReqItemsNuevo () {
    var table = $('#requerimientoItemsTable').DataTable({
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
        serverSide : true,
        processing: true,
        pageLength: 10,
        bDestroy: true,
        bFilter: false,
        bLengthChange: false,
        ajax : {
            beforeSend: function(){
                $.blockUI({ message: '<h1><img src="img/busy.gif" />Cargando...</h1>' });
            },
            url : contextPath + 'requerimiento/items/nuevo/list',
            type : 'post',
            data : function(d) {
            }
        },
        columns: [
            { "title" : "N°",
                "width" : "30px",
                "data": "numItem",
                "orderable": false
            },
            { "title" : "DESCRIPCION", "width" : "150px", "data": "codigo", "orderable": false },
            { "title" : "CATEGORIA", "width" : "110px", "data": "items", "orderable": false },
            { "title" : "CANTIDAD", "width" : "70px", "data": "areaNombre", "orderable": false },
            { "title" : "SUB TOTAL", "width" : "100px", "data": "areaResponsable", "orderable": false },
            { "title" : "TOTAL", "width" : "100px", "data": "estadoRequerimiento", "orderable": false },
            { "title" : "REGISTRADO POR", "width" : "120px", "data": null, "orderable": false },
            {
                "title": "OPCIONES",
                "class": '',
                "width": "70px",
                "orderable": false,
                "data": null,
                "render" : function (data, type, row) {
                    return '<button class="editarReqButton btn btn-outline-info btn-xs"  onclick="editarRequerimientoItem(\''+data.requerimientoId+'\', \''+data.areaResponsable +'\')" data-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i></button>'
                        +
                        '&nbsp;' +
                        '<button class="eliminarReqButton btn btn-outline-info btn-xs" onclick="eliminarRequerimientoItem(\''+ data.requerimientoId + '\')" data-toggle="tooltip" title="Eliminar"><i class="fas fa-trash"></i></button>';
                }
            }
        ]
    });
}

function cargarReqAdjuntosNuevo(){
    var table = $('#requerimientoAdjuntosTable').DataTable({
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
        serverSide : true,
        processing: true,
        pageLength: 10,
        bDestroy: true,
        bFilter: false,
        bLengthChange: false,
        ajax : {
            beforeSend: function(){
                $.blockUI({ message: '<h1><img src="img/busy.gif" />Cargando...</h1>' });
            },
            url : contextPath + 'requerimiento/adjuntos/nuevo/list',
            type : 'post',
            data : function(d) {

            }
        },
        columns: [
            { "title" : "N°",
                "width" : "30px",
                "data": "numItem",
                "orderable": false
            },
            { "title" : "TIPO", "width" : "70px", "data": "codigo", "orderable": false },
            { "title" : "OBSERVACION", "width" : "140px", "data": "observacion", "orderable": false },
            { "title" : "FORMATO", "width" : "50px", "data": "items", "orderable": false },
            { "title" : "REGISTRADO POR", "width" : "120px", "data": null, "orderable": false },
            {
                "title": "OPCIONES",
                "class": '',
                "width": "50px",
                "orderable": false,
                "data": null,
                "render" : function (data, type, row) {
                    return '<button class="editarReqAdjButton btn btn-outline-info btn-xs"  onclick="editarRequerimientoAdjunto(\''+data.requerimientoId+'\', \''+data.areaResponsable +'\')" data-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i></button>'
                        +
                        '&nbsp;' +
                        '<button class="eliminarReqAdjButton btn btn-outline-info btn-xs" onclick="eliminarRequerimientoAdjunto(\''+ data.requerimientoId + '\')" data-toggle="tooltip" title="Eliminar"><i class="fas fa-trash"></i></button>';
                }
            }
        ]
    });
}

$(document).on('change', '#requerimientoForm #montoTotal', function() {
    console.log("change montoTotal");
    var inputMontoTotal = $(this).val();
    console.log(inputMontoTotal);

    var mtoTotal = parseInt(inputMontoTotal);
    if(isNaN(mtoTotal)){
        mtoTotal = 0;
    }

    var inputMontoDetraccion = $('#requerimientoForm #montoDetraccion').val();
    var mtoDetraccion = parseInt(inputMontoDetraccion);
    if(isNaN(mtoDetraccion)){
        mtoDetraccion = 0;
    }

    var montoNeto = mtoTotal - mtoDetraccion;
    console.log("montoNeto:" + montoNeto);
    $('#requerimientoForm #montoNeto').val(montoNeto);
});

$(document).on('change', '#requerimientoForm #montoDetraccion', function() {
    console.log("change montoDetraccion");
    var inputMontoDetraccion = $(this).val();
    console.log(inputMontoDetraccion);

    var mtoDetraccion = parseInt(inputMontoDetraccion);
    if(isNaN(mtoDetraccion)){
        mtoDetraccion = 0;
    }

    var inputMontoTotal = $('#requerimientoForm #montoTotal').val();
    var mtoTotal = parseInt(inputMontoTotal);
    if(isNaN(mtoTotal)){
        mtoTotal = 0;
    }

    var montoNeto = mtoTotal - mtoDetraccion;
    console.log("montoNeto:" + montoNeto);
    $('#requerimientoForm #montoNeto').val(montoNeto);
});