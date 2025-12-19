var urlApiMantenimiento;
var urlApiParametros;
var urlInformes;
var idInformeMensual;


$(document).ready(function() {
    console.log("infomes documentos ready....");
    $('[data-bs-toggle="tooltip"]').tooltip();
    $(document).ajaxStop($.unblockUI);
    urlApiMantenimiento =  sessionStorage.getItem("sistema.urlApiMantenimiento");
    urlApiParametros =  sessionStorage.getItem("sistema.urlApiParametros");
    urlInformes =  sessionStorage.getItem("sistema.urlInformes");
    idInformeMensual = sessionStorage.getItem("entidad.informeMensualId");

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
    $("#mes").val(obtenerNombreMes(mes));                      // Campo de mes
    cargarInformeDocumentosTable();
});

//*************************************************/////////////////////////////////////************** */ */
function cargarInformeDocumentosTable() {

    var payload = {        
        idInformeMensual : idInformeMensual
    }
    
    $.ajax({
        url : urlInformes + '/informedocumentos/list', 
        method: 'post',
        dataType: 'json',
        data: payload,
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="../img/busy.gif" />Cargando...</h1>' });
        },
        success: function (result) {
            console.log("results for informes documentos table:");
            console.log(result);
            
            var table = $('#documentosTable').DataTable({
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
                        "width" : "40px",
                        "data": "informeDocumentosId",
                        "orderable": false
                    },
                    { "title": "TIPO", "width": "220px", "data": "tipoDocumento", "orderable": false },                    
                    { "title": "OBSERVACIONES", "width": "200px", "data": "observacion", "orderable": false },
                    { "title": "FORMATO", "width": "100px", "data": "formato", "orderable": false },
                    { "title": "REGISTRADO POR", "width": "180px", "data": "registradoPor", "orderable": false },
                    {
                        "title": "OPCIONES",
                        "width": "400px",
                        "orderable": false,
                        "data": null,
                        "render": function (data, type, row) {
                            var estadoInforme = sessionStorage.getItem("informeentidad.estado"); 
                            if(estadoInforme==="NUEVO"){
                                return '<button type="button" class="btn btn-primary btn-xs"  onclick="previsualizarDocumentoAdjunto(\''+data.informeDocumentosId +'\', \''+data.formato + '\', \''+data.nombreArchivo +'\', \''+ data.nombreServer +'\')" data-bs-toggle="tooltip" title="Visualizar"><i class="fas fa-eye"></i>VISUALIZAR</button>'
                                + '&nbsp;' + 
                                '<button type="button" class="btn btn-primary btn-xs"  onclick="editarDocumentoAdjunto(\''+ data.informeDocumentosId + '\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i>EDITAR</button>'
                                + '&nbsp;' +
                                '<button type="button" class="btn btn-primary btn-xs" onclick="eliminarDocumentoAdjunto(\''+ data.informeDocumentosId +'\', \''+data.nombreServer +'\')" data-bs-toggle="tooltip" title="Eliminar"><i class="fas fa-trash"></i>ELIMINAR</button>'
                                + '&nbsp;' +
                                '<button type="button" class="btn btn-primary btn-xs" onclick="descargarDocumentoAdjunto(\''+data.nombreServer +'\', \''+data.nombreArchivo +'\')" data-bs-toggle="tooltip" title="Descargar"><i class="fas fa-download"></i>DESCARGAR</button>';
                            }else {
                                return '<button type="button" class="btn btn-primary btn-xs"  onclick="previsualizarDocumentoAdjunto(\''+data.informeDocumentosId +'\', \''+data.formato + '\', \''+data.nombreArchivo +'\', \''+ data.nombreServer +'\')" data-bs-toggle="tooltip" title="Visualizar"><i class="fas fa-eye"></i>VISUALIZAR</button>'
                                + '&nbsp;' +                                
                                '<button type="button" class="btn btn-primary btn-xs" onclick="descargarDocumentoAdjunto(\''+data.nombreServer +'\', \''+data.nombreArchivo +'\')" data-bs-toggle="tooltip" title="Descargar"><i class="fas fa-download"></i>DESCARGAR</button>';
                            } 
                        }
                    }
                ]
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

/********************************************************************************************************** */

function informeMensualDocumentoFormSettings(urlEndpoint, informeId) {
    console.log("informeMensualDocumentoFormSettings....");
    $("#informeMensualDocumentoForm").bootstrapValidator({
        feedbackIcons : {
            valid : 'glyphicon glyphicon-ok',
            invalid : 'glyphicon glyphicon-remove',
            validating : 'glyphicon glyphicon-refresh'
        },        
        fields : {
            /*
            'parametroIdTipoAdjuntoId' : {
                validators : {
                    notEmpty : {
                        message : 'El campo Tipo de Documento Adjunto es obligatorio'
                    }
                }
            },
            */
            'observaciones' : {
                validators : {
                    stringLength : {
                        max : 500,
                        message : 'El campo Observacion es m\u00E1ximo 500 caracteres'
                    }
                }
            },
            archivo: {
                validators: {
                    callback: {
                        message: 'El archivo es obligatorio',
                        callback: function(value, validator, $field) {
                            var ingresoFue = $('#informeMensualDocumentoForm #actualizarAdjunto').is(':checked');
                            if ((!ingresoFue || (ingresoFue && $.trim(value).length > 0))) {
                                return true;
                            } else {
                                return false;
                            }
                        }
                    },
                    file: {
                        extension: 'doc,docx,pdf,rtf,txt,png,jpeg,jpg,xls,xlsx',
                        type: 'application/pdf,application/msword,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/rtf,text/plain,image/jpg,image/jpeg,image/png',
                        maxSize: 10240000,
                        message: 'El archivo no corresponde al formato adecuado (PDF, DOC, JPG, PNG, XLS, TXT, DOCX, RTF, JPEG, XLSX)'
                    }
                }
            }
        }
    }).on('success.form.bv', function(e, data) {
        console.log("informeMensualGastoFormSettings validacion de campos ok");        
        e.preventDefault();
        var $form = $(e.target);
        main.toUpperCaseInputs();
        var form = $('#informeMensualDocumentoForm')[0];

        var tipoAdjunto = $("#informeMensualDocumentoForm #parametroIdTipoAdjuntoId").val();
        if(tipoAdjunto === ""){
            swal({
                title: "Error",
                text: 'Debe seleccionar el Tipo de archivo adjunto.',
                type: "error",
                confirmButtonText: "Aceptar"
            }).catch(swal.noop);
            $('#informeMensualDocumentoForm #btnGrabar').prop( "disabled", false );
        }else {
            $.ajax({
                type: 'post',
                url : contextPath + 'informes/documentos/grabar',
                data : new FormData(form),
                processData : false,
                contentType : false,
                cache : false,
                mimeType: 'multipart/form-data',
                beforeSend: function(){
                    console.log("beforeSend insert documento MENSUAL");
                    $("#informeMensualDocumentoModal").modal("hide");
                    $.blockUI({ message: '<h1><img src="../img/busy.gif"/>Grabando...</h1>' });
                },
                success: function (response) {
                    var respuesta = JSON.parse(response);
                    console.log("respuesta:");
                    console.log(respuesta);
                    if (respuesta.status == 'SUCCESS') {
                        swal({
                            title: "&Eacute;xito",
                            text: "DATOS REGISTRADOS EXITOSAMENTE",
                            type: "success",
                            timer: 1500,
                            confirmButtonText: "Aceptar"
                        }).catch(swal.noop);
                        //$("#informeMensualDocumentoModal").modal("hide");
                        cargarInformeDocumentosTable();
                    } else if (respuesta.status == 'ERROR') {
                        swal({
                            title: "Error",
                            text: 'Error al grabar Documento Adjunto. Intente en unos minutos.',
                            type: "error",
                            confirmButtonText: "Aceptar"
                        }).catch(swal.noop);
                        console.log("ERROR:" + respuesta.message);
                    }
                },
                error: function(error) {
                    swal({
                        title: "Error",
                        text: 'Error al grabar Documento Adjunto. Intente en unos minutos.',
                        type: "error",
                        confirmButtonText: "Aceptar"
                    }).catch(swal.noop);
                }
            });
            //end ajax
        }


    });
}


/*********************************************************************************************************** */
$("#btnAgregarAdjunto").click(function() {
    console.log("agregarAdjunto..");

    $.ajax({
        type : 'get',
        url: contextPath + 'informes/documentos/get/-1',
        success : function(response) {
            $("#informeMensualDocumentoModal").replaceWith(response);
            $("#informeMensualDocumentoForm #actualizaAdjDiv").css("display", "none");
            $("#informeMensualDocumentoForm #adjuntoDiv").css("display", "");
            $("#informeMensualDocumentoForm #actualizarAdjunto").prop("checked", true);
            informeMensualDocumentoFormSettings(urlInformes, -1);
        },
        complete : function(response) {
            var modal = new bootstrap.Modal(document.getElementById('informeMensualDocumentoModal'));
            modal.show();
            $("#informeMensualDocumentoModalTitle").text("AGREGAR ARCHIVO ADJUNTO");
            $("#informeMensualDocumentoForm #hidDocumentoAdjuntoId").val("");
            $("#informeMensualDocumentoForm #hidInformeMensualId").val(idInformeMensual);
            $('#informeMensualDocumentoForm #observaciones').val("");
            cargarSelectTipoDocumentoAdjunto();
        }
    });
});


function cargarSelectTipoDocumentoAdjunto() {
    var $selectTipoDocumentoAdjunto = $('#informeMensualDocumentoForm #parametroIdTipoAdjuntoId');
    $selectTipoDocumentoAdjunto.empty();
    $selectTipoDocumentoAdjunto.append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: urlApiParametros + "/list/get/" + CONST_COD_PAR_TIP_DOC_ADJUNTO,
        success: function(response) {
            response.forEach(function(d, i) {
                $selectTipoDocumentoAdjunto.append('<option value="'+d.ParametroId+'">'+d.Descripcion+'</option>');
            });
        }
    });

}

$(document).on("change", "#informeMensualDocumentoForm #actualizarAdjunto", function() {
    var ad = $(this).is(':checked');
    if (ad === true) {
        $("#informeMensualDocumentoForm #adjuntoDiv").css("display", "");
    } else {
        $("#informeMensualDocumentoForm #adjuntoDiv").css("display", "none");
    }

    $("#informeMensualDocumentoForm").bootstrapValidator('revalidateField', 'archivo');
});

/*************************************************************************************************/
function informeMensualDocumentoFormUpdateSettings(urlEndpoint, informeId) {
    console.log("informeMensualDocumentoFormUpdateSettings....");
    $("#informeMensualDocumentoUpdateForm").bootstrapValidator({
        feedbackIcons : {
            valid : 'glyphicon glyphicon-ok',
            invalid : 'glyphicon glyphicon-remove',
            validating : 'glyphicon glyphicon-refresh'
        },
        fields : {
            /*
            'parametroIdTipoAdjuntoId' : {
                validators : {
                    notEmpty : {
                        message : 'El campo Tipo de Documento Adjunto es obligatorio'
                    }
                }
            },

            'observaciones' : {
                validators : {
                    stringLength : {
                        max : 500,
                        message : 'El campo Observacion es m\u00E1ximo 500 caracteres'
                    }
                }
            }
            */
            /*
            'archivo': {
                validators: {
                    callback: {
                        message: 'El archivo es obligatorio',
                        callback: function(value, validator, $field) {
                            var ingresoFue = $('#informeMensualDocumentoUpdateForm #actualizarAdjunto').is(':checked');
                            if ((!ingresoFue || (ingresoFue && $.trim(value).length > 0))) {
                                return true;
                            } else {
                                return false;
                            }
                        }
                    },
                    file: {
                        extension: 'doc,docx,pdf,rtf,txt,png,jpeg,jpg,xls,xlsx',
                        type: 'application/pdf,application/msword,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/rtf,text/plain,image/jpg,image/jpeg,image/png',
                        maxSize: 10240000,
                        message: 'El archivo no corresponde al formato adecuado (PDF, DOC, JPG, PNG, XLS, TXT, DOCX, RTF, JPEG, XLSX)'
                    }
                }

             */
        }
    }).on('success.form.bv', function(e, data) {
        console.log(" validacion de campos ok");
        e.preventDefault();
        var $form = $(e.target);
        main.toUpperCaseInputs();
        var form = $('#informeMensualDocumentoUpdateForm')[0];

        var tipoAdjunto = $("#informeMensualDocumentoUpdateForm #parametroIdTipoAdjuntoId").val();
        var existeObservaciones = 0;
        if(tipoAdjunto === ""){
            swal({
                title: "Error",
                text: 'Debe seleccionar el Tipo de archivo adjunto.',
                type: "error",
                confirmButtonText: "Aceptar"
            }).catch(swal.noop);
            $('#informeMensualDocumentoUpdateForm #btnGrabar').prop( "disabled", false );
            existeObservaciones = 1;
        }

        if  (existeObservaciones == 0 ) {
            var ingresarArchivo = $('#informeMensualDocumentoUpdateForm #actualizarAdjunto').is(':checked');
            console.log("ingresarArchivo=" + ingresarArchivo);
            var archivo = $('#informeMensualDocumentoUpdateForm #archivo').val();
            console.log("archivo=" + archivo);
            console.log("archivo3=" + archivo.length);
            if ( ingresarArchivo && $.trim(archivo).length == 0  ) {
                console.log("archivo error");
                swal({
                    title: "Error",
                    text: 'Debe seleccionar el Archivo adjunto.',
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
                $('#informeMensualDocumentoUpdateForm #btnGrabar').prop( "disabled", false );
                existeObservaciones = 1;
            }
        }

        if  (existeObservaciones == 0 ) {
            var idTipoAdjunto =  $('#informeMensualDocumentoUpdateForm #parametroIdTipoAdjuntoId').val();
            $('#informeMensualDocumentoUpdateForm #hidTipoDocumentoAdjuntoId').val(idTipoAdjunto);
            $.ajax({
                type: 'post',
                url: contextPath + 'informes/documentos/actualizar',
                data: new FormData(form),
                processData: false,
                contentType: false,
                cache: false,
                mimeType: 'multipart/form-data',
                beforeSend: function () {
                    console.log("beforeSend insert documento MENSUAL");
                    $("#informeMensualDocumentoUpdateModal").modal("hide");
                    $.blockUI({message: '<h1><img src="../img/busy.gif"/>Grabando...</h1>'});
                },
                success: function (response) {
                    var respuesta = JSON.parse(response);
                    console.log("respuesta:");
                    console.log(respuesta);
                    if (respuesta.status == 'SUCCESS') {
                        swal({
                            title: "&Eacute;xito",
                            text: "DATOS REGISTRADOS EXITOSAMENTE",
                            type: "success",
                            timer: 1500,
                            confirmButtonText: "Aceptar"
                        }).catch(swal.noop);
                        // $("#informeMensualDocumentoUpdateModal").modal("hide");
                        cargarInformeDocumentosTable();
                    } else if (respuesta.status == 'ERROR') {
                        swal({
                            title: "Error",
                            text: 'Error al grabar Documento Adjunto. Intente en unos minutos.',
                            type: "error",
                            confirmButtonText: "Aceptar"
                        }).catch(swal.noop);
                        console.log("ERROR:" + respuesta.message);
                    }

                },
                error: function (error) {
                    swal({
                        title: "Error",
                        text: 'Error al actualizar Documento Adjunto. Intente en unos minutos.',
                        type: "error",
                        confirmButtonText: "Aceptar"
                    }).catch(swal.noop);
                }
            });
        }
    });
}

function editarDocumentoAdjunto(id) {
    console.log("editarDocumentoAdjunto id :" + id);
    $.ajax({
        type: 'get',
        url: contextPath + 'informes/documentos/get/' + id,
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="../img/busy.gif"/>Cargando...</h1>' });
        },
        success: function(response) {
            $("#informeMensualDocumentoUpdateModal").replaceWith(response);
            $("#informeMensualDocumentoUpdateForm #actualizaAdjDiv").css("display", "");
            informeMensualDocumentoFormUpdateSettings(urlInformes, id);
            // $("#informeMensualDocumentoModal").replaceWith(response);
            // $("#informeMensualDocumentoForm #actualizaAdjDiv").css("display", "");
            // informeMensualDocumentoFormSettings(urlInformes, -1);
        },
        complete: function(response) {
            var modal = new bootstrap.Modal(document.getElementById('informeMensualDocumentoUpdateModal'));
            modal.show();
            $("#informeMensualDocumentoUpdateModalTitle").text("EDITAR ARCHIVO ADJUNTO");
            var idTipoAdjunto =  $('#informeMensualDocumentoUpdateForm #hidTipoDocumentoAdjuntoId').val();
            console.log("idTipoAdjunto:" + idTipoAdjunto);
            $('#informeMensualDocumentoUpdateForm #hidInformeMensualId').val(idInformeMensual);
            cargarSelectTipoDocumentoAdjuntoUpdate(parseInt(idTipoAdjunto));

            // var modal = new bootstrap.Modal(document.getElementById('informeMensualDocumentoModal'));
            // modal.show();
            // $("#informeMensualDocumentoModalTitle").text("EDITAR ARCHIVO ADJUNTO 2");
            // var idTipoAdjunto = $('#informeMensualDocumentoForm #hidTipoDocumentoAdjuntoId').val();
            //
            // console.log("idTipoAdjunto:" + idTipoAdjunto);
            //
            // $('#informeMensualDocumentoForm #hidInformeMensualId').val(idInformeMensual);
            // cargarSelectTipoDocumentoAdjuntoUpdate(parseInt(idTipoAdjunto));
        }
    });
}

function cargarSelectTipoDocumentoAdjuntoUpdate(idTipo) {
    var $selectTipoDocumentoAdjunto = $('#informeMensualDocumentoUpdateForm #parametroIdTipoAdjuntoId');
    $selectTipoDocumentoAdjunto.empty();
    $selectTipoDocumentoAdjunto.append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: urlApiParametros + "/list/get/" + CONST_COD_PAR_TIP_DOC_ADJUNTO,
        success: function(response) {
            response.forEach(function(d, i) {
				if(idTipo === d.ParametroId){
					$selectTipoDocumentoAdjunto.append('<option selected value="'+d.ParametroId+'">'+d.Descripcion+'</option>');
				}else {
					$selectTipoDocumentoAdjunto.append('<option value="'+d.ParametroId+'">'+d.Descripcion+'</option>');
                }					
            });
        }
    });
}

$(document).on("change", "#informeMensualDocumentoUpdateForm #actualizarAdjunto", function() {
    var ad = $(this).is(':checked');
    if (ad === true) {
        $("#informeMensualDocumentoUpdateForm #archivo").prop( "required", true );
        $("#informeMensualDocumentoUpdateForm #adjuntoDiv").css("display", "");
        console.log("change adjunto 1.....");
    } else {
        $("#informeMensualDocumentoUpdateForm #adjuntoDiv").css("display", "none");
        $("#informeMensualDocumentoUpdateForm #archivo").prop( "required", false );
        console.log("change adjunto 2.....");
    }

});


/************************************************************************************************ */
function eliminarDocumentoAdjunto(id, filenameServer){
    console.log("eliminarDocumentoAdjunto id:" + id);
    console.log("eliminarDocumentoAdjunto filenameServer:" + filenameServer);
    swal({
        title: "Eliminar",
        text: '¿Est\u00E1 seguro de eliminar el archivo adjunto ?',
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
                    beforeSend: function(){
                        $.blockUI({message: '<h1><img src="../img/busy.gif"/>Eliminando...</h1>'});
                    },
                    url : contextPath + 'informes/documentos/eliminar/' + id  + '?filenameServer=' + filenameServer ,
                    success : function(response) {
                        if (response.status == 'SUCCESS') {
                            swal({
                                title : "&Eacute;xito",
                                text: 'Archivo adjunto eliminado',
                                type : "success",
                                timer : 2000,
                                confirmButtonText : "Aceptar"
                            }).catch(swal.noop);
                            cargarInformeDocumentosTable();                           
                        } else if (response.status == 'ERROR') {
                            swal({
                                title : "Error",
                                text: 'Error al eliminar Archivo adjunto: ' + response.message,
                                type : "error",
                                confirmButtonText : "Aceptar"
                            }).catch(swal.noop);
                            console.log(response);
                        }
                    }
                });
            }
        }
    ).catch(swal.noop);
}

function descargarDocumentoAdjunto(filenameServer, nombreArchivo) {
    var urlDescargar = contextPath + 'informes/documentos/descargar/' + filenameServer + '?nombreArchivo=' + nombreArchivo;
    window.open(urlDescargar, '_blank');
}

function previsualizarDocumentoAdjunto(id, formato, nombreArchivo, nombreServer) {
    var urlPrevisualizar = contextPath + 'informes/documentos/previsualizar/' + id + '?nombreArchivo=' + nombreArchivo + '&nombreServer=' + nombreServer;
    $.blockUI({ message: '<h1><img src="../img/busy.gif"/>Generando Vista...</h1>' });
    var modal = new bootstrap.Modal(document.getElementById('previewModal'));
    modal.show();
    $("#previewDiv").text("Cargando...");
    console.log("formato:" + formato);

    if (formato == '.PNG' || formato == '.JPEG' || formato == '.JPG' || formato == '.GIF') {
        $("#previewDiv").text("");
        $('#previewDiv').prepend('<img class="image-responsive" src="'+urlPrevisualizar+'" />');
    } else if (formato == '.PDF') {
        PDFObject.embed(urlPrevisualizar, "#previewDiv", optionsPDFObject);
    } else {
        $("#previewDiv").text('El documento no se puede previsualizar para este formato. Haga clic en descargar para obtenerlo.');
    }
    setTimeout($.unblockUI, 3000);
}

$("#regresarBtn").click(function() {
    window.location.href = contextPath + 'informes';
});


/**********************************************************************/
$("#btnirIngresos").click(function() {
    window.location.href = contextPath + 'informes/ingresos';
});

$("#btnirGastos").click(function() {
    window.location.href = contextPath + 'informes/gastos';
});