var puedeVerOtrasAreas;
var puedeRevisar;
var puedePagar;
var puedeAutorizar;
var puedeFinalizar;
var index;
var estadoReqActual;
var esJefeArea;

$(document).ready(function() {
    console.log("ready....");
    $('[data-toggle="tooltip"]').tooltip();

    $.blockUI({ message: '<h1><img src="img/busy.gif" />Cargando...</h1>' });
    puedeVerOtrasAreas = sessionStorage.getItem("usuario.PuedeVerOtrasAreas");
    puedeRevisar = sessionStorage.getItem("usuario.PuedeRevisar");
    puedePagar = sessionStorage.getItem("usuario.PuedePagar");
    puedeAutorizar = sessionStorage.getItem("usuario.PuedeAutorizar");
    puedeFinalizar = sessionStorage.getItem("usuario.PuedeFinalizar");
    esJefeArea = sessionStorage.getItem("usuario.EsJefeArea");

    var codigoReq= sessionStorage.getItem("req.Codigo");
    console.log("codigoReq...." + codigoReq);
    $('#CodReq').text(codigoReq);
    $('#txtCodReq').text(codigoReq);
    estadoReqActual = sessionStorage.getItem("req.DescEstado");
    console.log("estadoReqActual...." + estadoReqActual);

    var AreaId = sessionStorage.getItem("usuario.AreaId");
    console.log("AreaId...." + AreaId);
    //var nombresUsuario = sessionStorage.getItem("usuario.Nombres");
    //console.log("nombresUsuario...." + nombresUsuario);

    var $selectAreaId = $('#requerimientoEditForm #areaId');
    $selectAreaId.change();
    //deshabilitado
    $selectAreaId.prop( "disabled", true );

    requerimientoEditFormSettings();

    //assign values
    var usuarioId = sessionStorage.getItem("usuario.Id");
    $('#requerimientoEditForm #hidUsuarioId').val(usuarioId);

    var solicitante = sessionStorage.getItem("req.Solicitante");
    $('#requerimientoEditForm #solicitante').val(solicitante);

    cargarReqItems();
    cargarReqAdjuntos();
    $.unblockUI();

    var estadoReq = $('#requerimientoEditForm #hidEstadoReq').val();
    var $btnAgregarItem = $('#requerimientoEditForm #btnAgregarItem');
    var $btnAgregarAdjunto = $('#requerimientoEditForm #btnAgregarAdjunto');

    // if( estadoReq == CONST_COD_PAR_EST_REQ_NUE) {
    //     //valida JEFE DE AREA
    //     if (esJefeArea == "0") {
    //         verFormDeshabilitado();
    //         $btnAgregarItem.hide();
    //         $btnAgregarAdjunto.hide();
    //     }
    // }

    if(puedeVerOtrasAreas == "0") {

        if( estadoReq == CONST_COD_PAR_EST_REQ_FIN ||   estadoReq == CONST_COD_PAR_EST_REQ_CAN
            ||   estadoReq == CONST_COD_PAR_EST_REQ_ENV ||   estadoReq == CONST_COD_PAR_EST_REQ_REV
            ||   estadoReq == CONST_COD_PAR_EST_REQ_AUT ||   estadoReq == CONST_COD_PAR_EST_REQ_PEN
            ||   estadoReq == CONST_COD_PAR_EST_REQ_PAG
        ){
            verFormDeshabilitado();
            $("#motivoCompraTitle").text("Sustento de Inversión");
            $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop( "disabled", true );
            $('#requerimientoEditForm #comentarios').prop( "disabled", true );

            $btnAgregarItem.hide();
            $btnAgregarAdjunto.hide();
        }else {
            //ESTA RECHAZADO O ES NUEVO

            $("#motivoCompraTitle").text("Motivo de Compra y/o Servicio");            
            $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop( "disabled", true );
            $('#requerimientoEditForm #comentarios').prop( "disabled", true );
            $('#requerimientoEditForm #parametroIdTipoFondoId').prop( "disabled", false );
            $('#requerimientoEditForm #parametroIdTipoGastoId').prop( "disabled", false );
        }


    }else {
        //puedeVerOtrasAreas = '1'

        //deshabilita onchange del campo estado
        $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').off('change');
        console.log("deshanilitando onchange parametroIdEstadoRequerimientoId");

        var $btnGrabar = $('#requerimientoEditForm #btnGrabar');
        $btnGrabar.prop("disabled", true );
        $btnGrabar.attr('disabled','disabled');
                //deshabilitar campos
        if( estadoReq == CONST_COD_PAR_EST_REQ_FIN || estadoReq == CONST_COD_PAR_EST_REQ_CAN){
            verFormDeshabilitado();
            $("#motivoCompraTitle").text("Sustento de Inversión");
            $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop( "disabled", true );
            $('#requerimientoEditForm #comentarios').prop( "disabled", true );
            
            $btnAgregarItem.hide();
            $btnAgregarAdjunto.hide();

        } else if( estadoReq == CONST_COD_PAR_EST_REQ_ENV ) {
            $("#motivoCompraTitle").text("Sustento de Inversión");
            deshabilitarInformacionGeneral(true);
            $('#requerimientoEditForm #parametroIdTipoFondoId').prop( "disabled", false );
            $('#requerimientoEditForm #parametroIdTipoGastoId').prop( "disabled", false );
            $btnAgregarItem.hide();
        } else if( estadoReq == CONST_COD_PAR_EST_REQ_REV || estadoReq == CONST_COD_PAR_EST_REQ_AUT
           || estadoReq == CONST_COD_PAR_EST_REQ_PAG
        ) {
            $("#motivoCompraTitle").text("Sustento de Inversión");
            deshabilitarInformacionGeneral(true);
            $btnAgregarItem.hide();
        }else if( estadoReq == CONST_COD_PAR_EST_REQ_PEN ) {
            $("#motivoCompraTitle").text("Sustento de Inversión");
            deshabilitarInformacionGeneral(true);
            $btnAgregarItem.hide();
            $btnGrabar.prop("disabled", false );
        }else if( estadoReq == CONST_COD_PAR_EST_REQ_RECH ) {

            $("#motivoCompraTitle").text("Motivo de Compra y/o Servicio");
            $btnGrabar.prop("disabled", false );
            $('#requerimientoEditForm #parametroIdTipoFondoId').prop( "disabled", false );
            $('#requerimientoEditForm #parametroIdTipoGastoId').prop( "disabled", false );
        }else if( estadoReq == CONST_COD_PAR_EST_REQ_NUE ) {
            //NUEVO
            $("#motivoCompraTitle").text("Motivo de Compra y/o Servicio");
            $('#requerimientoEditForm #comentarios').prop( "disabled", true );
            $btnGrabar.prop("disabled", false );
        }


    }
    index = $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop('selectedIndex');
    console.log("index=" + index);
    $(document).ajaxStop($.unblockUI);
});

function deshabilitarInformacionGeneral(disabled){
    $('#requerimientoEditForm #motivo').prop( "disabled", disabled );
    $('#requerimientoEditForm #asunto').prop( "disabled", disabled );
    $('#requerimientoEditForm #parametroIdTipoRequerimientoId').prop( "disabled", disabled );
    $('#requerimientoEditForm #parametroIdTipoFondoId').prop( "disabled", disabled );
    $('#requerimientoEditForm #parametroIdTipoGastoId').prop( "disabled", disabled );
}

function verFormDeshabilitado(){
    var $btnGrabar = $('#requerimientoEditForm #btnGrabar');

    $('#requerimientoEditForm #parametroIdTipoRequerimientoId').prop( "disabled", true );
    $('#requerimientoEditForm #motivo').prop( "disabled", true );
    $('#requerimientoEditForm #asunto').prop( "disabled", true );
    $('#requerimientoEditForm #parametroIdMedioPagoId').prop( "disabled", true );
    $('#requerimientoEditForm #bancoId').prop( "disabled", true );
    $('#requerimientoEditForm #parametroIdTipoMonedaId').prop( "disabled", true );
    $('#requerimientoEditForm #cuentaBancaria').prop( "disabled", true );
    $('#requerimientoEditForm #montoTotal').prop( "disabled", true );
    $('#requerimientoEditForm #afectoADetraccion').prop( "disabled", true );

    $('#requerimientoEditForm #montoDetraccion').prop( "disabled", true );
    $('#requerimientoEditForm #razonSocialPersonaNatural').prop( "disabled", true );
    $('#requerimientoEditForm #parametroIdTipoDocumentoId').prop( "disabled", true );
    $('#requerimientoEditForm #numeroDocumento').prop( "disabled", true );
    $('#requerimientoEditForm #email').prop( "disabled", true );
    $('#requerimientoEditForm #contacto').prop( "disabled", true );
    $('#requerimientoEditForm #celular').prop( "disabled", true );
    $('#requerimientoEditForm #direccion').prop( "disabled", true );
    $('#requerimientoEditForm #motivoCompra').prop( "disabled", true );
    $('#requerimientoEditForm #observaciones').prop( "disabled", true );

    var $btnAgregarItem = $('#requerimientoEditForm #btnAgregarItem');
    var $btnAgregarAdjunto = $('#requerimientoEditForm #btnAgregarAdjunto');

    
    //$btnAgregarItem.attr('disabled','disabled');
    //$btnAgregarAdjunto.prop("disabled", true );
    //$btnAgregarAdjunto.attr('disabled','disabled');
    $btnGrabar.prop("disabled", true );
    $btnGrabar.attr('disabled','disabled');
}

$(document).on('change', '#requerimientoEditForm #areaId', function() {
    var _areaId = $("#requerimientoEditForm #areaId").val();//sessionStorage.getItem("usuario.AreaId");
    console.log("cargando responsable _areaId:" + _areaId);
    $.ajax({
        type: 'get',
        url: urlApiMantenimiento + "/mantenimiento/areas/"+_areaId,
        success: function(response) {
            console.log(response);
            datosArea = response.data;
            $("#requerimientoEditForm #responsable").val(datosArea.Responsable);
        }
    });
});

$("#btnCancelar").click(function() {
    window.location.href = contextPath + 'requerimientos';
});

$("#regresarBtn").click(function() {
    window.location.href = contextPath + 'requerimientos';
});

$(document).on('click', '#requerimientoEditForm #parametroIdEstadoRequerimientoId', function(e) {
    console.log("dentro de click parametroIdEstadoRequerimientoId");
    $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').on('change');
});

$(document).on('change', '#requerimientoEditForm #parametroIdEstadoRequerimientoId', function(e) {
    console.log("dentro de onchange parametroIdEstadoRequerimientoId");
    var estadoReq = $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').val();

    var mensaje;
    if(estadoReq ==CONST_COD_PAR_EST_REQ_ENV){

        if(esJefeArea == "1") {
            if(estadoReqActual == "NUEVO" || estadoReqActual == "RECHAZADO"){
                console.log("puede pasar a enviado - req NUEVO");
                $('#requerimientoEditForm #btnGrabar').prop( "disabled", false );
            }else {
                console.log("no puede pasar a enviado - req NO NUEVO");
                e.preventDefault();
                swal({
                    title : "Error",
                    text: "No se puede pasar a ENVIADO el Requerimiento porque no se encuentra en estado NUEVO o RECHAZADO",
                    type : "error",
                    confirmButtonText : "Aceptar"
                }).catch(swal.noop);
                $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop('selectedIndex', index);
            }
        }else {
            e.preventDefault();
            console.log("no puede pasar a enviado");
            swal({
                title : "Error",
                text: "Usted no tiene permiso para pasar a ENVIADO el Requerimiento",
                type : "error",
                confirmButtonText : "Aceptar"
            }).catch(swal.noop);

            $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop('selectedIndex', index);
        }

    }else if(estadoReq == CONST_COD_PAR_EST_REQ_REV || estadoReq == CONST_COD_PAR_EST_REQ_RECH){
        if(puedeRevisar == "1"){
            console.log("puede revisar");
            $('#requerimientoEditForm #btnGrabar').prop( "disabled", false );
        }else {
            console.log("no puede revisar");
            if(estadoReq == CONST_COD_PAR_EST_REQ_REV){
                mensaje = 'Usted no tiene permiso para pasar a REVISADO el Requerimiento';
            }else {
                mensaje = 'Usted no tiene permiso para pasar a RECHAZADO el Requerimiento';
            }
            e.preventDefault();
            swal({
                title : "Error",
                text: mensaje,
                type : "error",
                confirmButtonText : "Aceptar"
            }).catch(swal.noop);

            $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop('selectedIndex', index);
            
        }
    }else if(estadoReq ==CONST_COD_PAR_EST_REQ_AUT){

        if(puedeAutorizar == "1"){
            if(estadoReqActual == "REVISADO" ){
                console.log("puede pasar a AUTORIZADO - req REVISADO");
                $('#requerimientoEditForm #btnGrabar').prop( "disabled", false );
            }else {
                console.log("no puede pasar a AUTORIZADO - req NO REVISADO");
                e.preventDefault();
                swal({
                    title : "Error",
                    text: "No se puede pasar a AUTORIZADO el Requerimiento porque no se encuentra en estado REVISADO",
                    type : "error",
                    confirmButtonText : "Aceptar"
                }).catch(swal.noop);
                $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop('selectedIndex', index);
            }
        }else {
            e.preventDefault();
            console.log("no puede pasar a autorizado");
            swal({
                title : "Error",
                text: "Usted no tiene permiso para pasar a AUTORIZADO el Requerimiento",
                type : "error",
                confirmButtonText : "Aceptar"
            }).catch(swal.noop);

            $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop('selectedIndex', index);
        }

    } else if(estadoReq ==CONST_COD_PAR_EST_REQ_PEN){

        if(puedeAutorizar == "1"){
            if(estadoReqActual == "REVISADO" ){
                console.log("puede pasar a pendiente - req REVISADO");
                $('#requerimientoEditForm #btnGrabar').prop( "disabled", false );
            }else {
                console.log("no puede pasar a pendiente - req NO REVISADO");
                e.preventDefault();
                swal({
                    title : "Error",
                    text: "No se puede pasar a PENDIENTE el Requerimiento porque no se encuentra en estado REVISADO",
                    type : "error",
                    confirmButtonText : "Aceptar"
                }).catch(swal.noop);
                $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop('selectedIndex', index);
            }
        }else {
            e.preventDefault();
            console.log("no puede pasar a PENDIENTE");
            swal({
                title : "Error",
                text: "Usted no tiene permiso para pasar a PENDIENTE el Requerimiento",
                type : "error",
                confirmButtonText : "Aceptar"
            }).catch(swal.noop);

            $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop('selectedIndex', index);
        }

   }else if(estadoReq ==CONST_COD_PAR_EST_REQ_CAN){

        if(puedeAutorizar == "1"){
            if(estadoReqActual == "REVISADO" ){
                console.log("puede pasar a CANCELADO - req REVISADO");
                $('#requerimientoEditForm #btnGrabar').prop( "disabled", false );
            }else {
                console.log("no puede pasar a CANCELADO - req NO REVISADO");
                e.preventDefault();
                swal({
                    title : "Error",
                    text: "No se puede pasar a CANCELADO el Requerimiento porque no se encuentra en estado REVISADO",
                    type : "error",
                    confirmButtonText : "Aceptar"
                }).catch(swal.noop);
                $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop('selectedIndex', index);
            }
        }else {
            e.preventDefault();
            console.log("no puede pasar a CANCELADO");
            swal({
                title : "Error",
                text: "Usted no tiene permiso para pasar a CANCELADO el Requerimiento",
                type : "error",
                confirmButtonText : "Aceptar"
            }).catch(swal.noop);

            $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop('selectedIndex', index);
        }

    }else if(estadoReq == CONST_COD_PAR_EST_REQ_PAG) {

        if(puedePagar == "1"){
            console.log("puede pagar");
            if(estadoReqActual == "AUTORIZADO"){
                //
                console.log("puede pagar - req AUTORIZADO");
                $('#requerimientoEditForm #btnGrabar').prop( "disabled", false );
                //PAGADO
                swal({
                    title: "OBSERVACION",
                    text: '¿Adjuntó su Comprobante de Pago?',
                    type: "question",
                    showCancelButton: true,
                    confirmButtonColor: "#dd6b55",
                    confirmButtonText: "No",
                    cancelButtonText: "Si",
                    reverseButtons: true
                }).then(
                    function (isConfirm) {
                        if (isConfirm) {
                            //console.log("Comprobante adjuntado");
                            var idReq = $("#requerimientoEditForm #hidRequerimientoId").val();
                            console.log("agregarAdjunto..");
                            console.log(idReq);

                            $.ajax({
                                type : 'get',
                                url: contextPath + 'requerimiento/adjuntos/get/-1',
                                success : function(response) {
                                    $("#requerimientoAdjuntoModal").replaceWith(response);
                                    $("#requerimientoAdjuntoForm #actualizaAdjDiv").css("display", "none");
                                    $("#requerimientoAdjuntoForm #adjuntoDiv").css("display", "");

                                    $("#requerimientoAdjuntoForm #actualizarAdjunto").prop("checked", true);
                                    requerimientoAdjuntoFormSettings();
                                },
                                complete : function(response) {
                                    $("#requerimientoAdjuntoModalTitle").text("AGREGAR ARCHIVO ADJUNTO");
                                    $("#requerimientoAdjuntoModal").modal("show");
                                    $('#requerimientoAdjuntoForm #hidRequerimientoId').val(idReq);
                                    $("#requerimientoAdjuntoForm").bootstrapValidator('revalidateField', 'archivo');
                                }
                            });
                        } else {
                            console.log("cancel.....");
                        }
                    }
                ).catch(swal.noop);
                //END VENTANA DE ADVERTENCIA
            }else {
                console.log("no se puede pagar - req no AUTORIZADO");
                e.preventDefault();
                swal({
                    title : "Error",
                    text: "No se puede pasar a PAGADO el Requerimiento porque no se encuentra en estado AUTORIZADO",
                    type : "error",
                    confirmButtonText : "Aceptar"
                }).catch(swal.noop);
                //$('#requerimientoEditForm #btnGrabar').prop( "disabled", true );
                $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop('selectedIndex', index);                
            }

        }else {
            e.preventDefault();
            console.log("no puede pagar");
            swal({
                title : "Error",
                text: "Usted no tiene permiso para pasar a PAGADO el Requerimiento",
                type : "error",
                confirmButtonText : "Aceptar"
            }).catch(swal.noop);
            
            $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop('selectedIndex', index);
                
            
        }

    }else if(estadoReq == CONST_COD_PAR_EST_REQ_FIN) {
        if(puedeFinalizar == "1") {
            console.log("puede Finalizar");

            if(estadoReqActual == "PAGADO"){
                $('#requerimientoEditForm #btnGrabar').prop("disabled", false);
                //FINALIZADO
                swal({
                    title: "OBSERVACION",
                    text: '¿Revisó y Adjuntó todos los documentos necesarios?',
                    type: "question",
                    showCancelButton: true,
                    confirmButtonColor: "#dd6b55",
                    confirmButtonText: "No",
                    cancelButtonText: "Si",
                    reverseButtons: true
                }).then(
                    function (isConfirm) {
                        if (isConfirm) {
                            var idReq = $("#requerimientoEditForm #hidRequerimientoId").val();
                            console.log("agregarAdjunto..");
                            console.log(idReq);

                            $.ajax({
                                type: 'get',
                                url: contextPath + 'requerimiento/adjuntos/get/-1',
                                success: function (response) {
                                    $("#requerimientoAdjuntoModal").replaceWith(response);
                                    $("#requerimientoAdjuntoForm #actualizaAdjDiv").css("display", "none");
                                    $("#requerimientoAdjuntoForm #adjuntoDiv").css("display", "");

                                    $("#requerimientoAdjuntoForm #actualizarAdjunto").prop("checked", true);
                                    requerimientoAdjuntoFormSettings();
                                },
                                complete: function (response) {
                                    $("#requerimientoAdjuntoModalTitle").text("AGREGAR ARCHIVO ADJUNTO");
                                    $("#requerimientoAdjuntoModal").modal("show");
                                    $('#requerimientoAdjuntoForm #hidRequerimientoId').val(idReq);
                                    $("#requerimientoAdjuntoForm").bootstrapValidator('revalidateField', 'archivo');
                                }
                            });
                        } else {
                            console.log("documentos adjuntados");
                        }
                    }
                ).catch(swal.noop);
            }else {
                console.log("no puede finalizar - req no pagado");
                swal({
                    title : "Error",
                    text: "No se puede FINALIZAR el Requerimiento porque no se encuentra en estado PAGADO",
                    type : "error",
                    confirmButtonText : "Aceptar"
                }).catch(swal.noop);
                e.preventDefault();
                $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop('selectedIndex', index);                
            }

        }else {
            console.log("no puede finalizar");
            e.preventDefault();
            swal({
                title : "Error",
                text: "Usted no tiene permiso para pasar a FINALIZADO el Requerimiento",
                type : "error",
                confirmButtonText : "Aceptar"
            }).catch(swal.noop);
            $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').prop('selectedIndex', index);
                        
        }
    }//END ELSE IF

});



//**********************************************************************************************************************
function cargarSelectAreas(puedeVerOtrasAreas, areaId){
    var $selectAreaId = $('#requerimientoEditForm #areaId');
    // $selectAreaId.empty();
    // $selectAreaId.append('<option value="">- SELECCIONAR -</option>');
    //
    // $.ajax({
    //     type: 'get',
    //     url: urlApiMantenimiento + "/mantenimiento/areas/get/list",
    //     success: function(response) {
    //         response.data.forEach(function(d, i) {
    //             // if(d.AreaId == areaId){
    //             //     $selectAreaId.append('<option value="'+d.AreaId+'" selected>'+d.Nombre+'</option>');
    //             //     $('#requerimientoEditForm #hidAreaId').val(areaId);
    //             // }else {
    //             //     $selectAreaId.append('<option value="'+d.AreaId+'">'+d.Nombre+'</option>');
    //             // }
    //
    //             $selectAreaId.append('<option value="'+d.AreaId+'">'+d.Nombre+'</option>');
    //         });
    //     }
    //
    //
    // });

    if(puedeVerOtrasAreas == "0"){
        //deshabilitar
        $selectAreaId.prop( "disabled", true );
    }


}


$("#requerimientoEditForm #btnAgregarItem").click(function() {
    var idReq = $("#requerimientoEditForm #hidRequerimientoId").val();
    console.log("agregarItem..");
    console.log(idReq);

    $.ajax({
        type : 'get',
        url: contextPath + 'requerimiento/items/get/-1',
        success : function(response) {
            $("#requerimientoItemModal").replaceWith(response);
            requerimientoItemFormSettings();
        },
        complete : function(response) {
            $("#requerimientoItemModalTitle").text("AGREGAR ITEM ");
            $("#requerimientoItemModal").modal("show");
            $('#requerimientoItemForm #hidRequerimientoId').val(idReq);
        }
    });


});


//****************************************************************
function requerimientoEditFormSettings() {
    $("#requerimientoEditForm").bootstrapValidator({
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
           //var estadoReq = $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').val();
           //console.log("estadoReq =" + estadoReq);
           // if (estadoReq == CONST_COD_PAR_EST_REQ_FIN){
           //     swal({
           //         title: "OBSERVACION",
           //         text: '¿Adjuntó su Comprobante de Pago?',
           //         type: "question",
           //         showCancelButton: true,
           //         confirmButtonColor: "#dd6b55",
           //         confirmButtonText: "Si",
           //         cancelButtonText: "No"
           //     }).then(
           //         function (isConfirm) {
           //             if (isConfirm) {
           //                 e.preventDefault();
           //                 var $form = $(e.target);
           //                 main.toUpperCaseInputs();
           //                 $.ajax({
           //                     type : $form.attr('method'),
           //                     url : $form.attr('action'),
           //                     data : $form.serialize(),
           //                     beforeSend: function(){
           //                         $.blockUI({ message: '<h1><img src="../../img/busy.gif" />Procesando...</h1>' });
           //                     },
           //                     success : function(response) {
           //                         console.log("response:");
           //                         console.log(response);
           //                         var respuesta = eval(response);
           //                         console.log("respuesta:");
           //                         console.log(respuesta);
           //                         if (response.status == 'SUCCESS') {
           //                             swal({
           //                                 title : "&Eacute;xito",
           //                                 text: response.message,
           //                                 type : "success",
           //                                 timer : 3000,
           //                                 confirmButtonText : "Aceptar"
           //                             }).catch(swal.noop);
           //                             //var requerimientoId = $("#requerimientoEditForm #hidRequerimientoId").val();
           //                             //window.location.href = contextPath + 'requerimientos/edit/' + requerimientoId;
           //                             window.location.hash ="notSec";
           //                             window.location.hash='secP';
           //                         } else if (response.status == 'ERROR') {
           //                             swal({
           //                                 title : "Error",
           //                                 text: 'Error al grabar: ' + response.message,
           //                                 type : "error",
           //                                 confirmButtonText : "Aceptar"
           //                             }).catch(swal.noop);
           //
           //                         }
           //                     }
           //                 });
           //             }
           //         }
           //     ).catch(swal.noop);
           // } else {
           //
           // }//end if

           //save
            e.preventDefault();
            var $form = $(e.target);
            main.toUpperCaseInputs();
            $.ajax({
                type : $form.attr('method'),
                url : $form.attr('action'),
                data : $form.serialize(),
                beforeSend: function(){
                    $.blockUI({ message: '<h1><img src="../../img/busy.gif" />Procesando...</h1>' });
                },
                success : function(response) {
                    console.log("response:");
                    console.log(response);
                    var respuesta = eval(response);
                    console.log("respuesta:");
                    console.log(respuesta);
                    if (response.status == 'SUCCESS') {
                        swal({
                            title : "&Eacute;xito",
                            text: response.message,
                            type : "success",
                            timer : 3000,
                            confirmButtonText : "Aceptar"
                        }).catch(swal.noop);
                        var estadoReq = $('#requerimientoEditForm #parametroIdEstadoRequerimientoId').val();
                        if(estadoReq == CONST_COD_PAR_EST_REQ_REV ){
                            sessionStorage.setItem("req.DescEstado", "REVISADO");
                        }
                        if(estadoReq == CONST_COD_PAR_EST_REQ_CAN ){
                            sessionStorage.setItem("req.DescEstado", "CANCELADO");
                        }
                        if(estadoReq == CONST_COD_PAR_EST_REQ_PEN ){
                            sessionStorage.setItem("req.DescEstado", "PENDIENTE");
                        }
                        if(estadoReq == CONST_COD_PAR_EST_REQ_AUT ){
                            sessionStorage.setItem("req.DescEstado", "AUTORIZADO");
                        }
                        if(estadoReq == CONST_COD_PAR_EST_REQ_RECH ){
                            sessionStorage.setItem("req.DescEstado", "RECHAZADO");
                        }
                        if(estadoReq == CONST_COD_PAR_EST_REQ_ENV ){
                            sessionStorage.setItem("req.DescEstado", "ENVIADO");
                        }
                        if(estadoReq == CONST_COD_PAR_EST_REQ_PAG ){
                            sessionStorage.setItem("req.DescEstado", "PAGADO");
                        }
                        if(estadoReq == CONST_COD_PAR_EST_REQ_FIN ){
                            sessionStorage.setItem("req.DescEstado", "FINALIZADO");
                        }

                        var requerimientoId = $("#requerimientoEditForm #hidRequerimientoId").val();
                        window.location.href = contextPath + 'requerimientos/edit/' + requerimientoId;
                        //window.location.hash ="notSec";
                        //window.location.hash='secP';

                    } else if (response.status == 'ERROR') {
                        swal({
                            title : "Error",
                            text: 'Error al grabar: ' + response.message,
                            type : "error",
                            confirmButtonText : "Aceptar"
                        }).catch(swal.noop);

                    }
                }
            });

        });

}

//**************************************** LISTADOS ************************************************//
function cargarReqItems () {
    var puedeVerOtrasAreas = sessionStorage.getItem("usuario.PuedeVerOtrasAreas");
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
            url : contextPath + 'requerimiento/items/list',
            type : 'post',
            data : function(d) {
                d.filRequerimientoId = $("#requerimientoEditForm #hidRequerimientoId").val();
            }
        },
        columns: [
            { "title" : "N°",
                "width" : "10px",
                "data": "numItem",
                "orderable": false
            },
            { "title" : "DESCRIPCION", "width" : "150px", "data": "descripcion", "orderable": false },
            { "title" : "CATEGORIA", "width" : "110px", "data": "categoria", "orderable": false },
            { "title" : "CANTIDAD", "width" : "70px", "data": "cantidad", "orderable": false },
            { "title" : "SUB TOTAL", "width" : "70px", "data": "precio", "orderable": false },
            { "title" : "TOTAL", "width" : "70px", "data": "total", "orderable": false },
            { "title" : "REGISTRADO POR", "width" : "120px", "data": "registradoPor", "orderable": false },
            {
                "title": "OPCIONES",
                "class": '',
                "width": "70px",
                "orderable": false,
                "data": null,
                "render" : function (data, type, row) {

                    var estadoReq = $('#requerimientoEditForm #hidEstadoReq').val();
                    if (estadoReq == CONST_COD_PAR_EST_REQ_NUE || estadoReq == CONST_COD_PAR_EST_REQ_RECH ) {
                        return '<a class="editarReqItemButton btn btn-outline-info btn-xs"  onclick="editarRequerimientoItem(\''+data.requerimientoItemId+'\')" role="button" data-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i></a>'
                            +
                            '&nbsp;' +
                            '<a class="eliminarReqItemButton btn btn-outline-info btn-xs" onclick="eliminarRequerimientoItem(\''+ data.requerimientoItemId + '\')"  role="button" data-toggle="tooltip" title="Eliminar"><i class="fas fa-trash"></i></a>';
                    }else {
                        return '<a class="verReqItemButton btn btn-outline-info btn-xs"  onclick="verRequerimientoItem(\''+data.requerimientoItemId+'\')" role="button" data-toggle="tooltip" title="Ver"><i class="fas fa-pencil-alt"></i></a>';
                    }

                }
            }
        ]
    });
}

function cargarReqAdjuntos(){
    var puedeVerOtrasAreas = sessionStorage.getItem("usuario.PuedeVerOtrasAreas");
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
            url : contextPath + 'requerimiento/adjuntos/list',
            type : 'post',
            data : function(d) {
                d.filRequerimientoId = $("#requerimientoEditForm #hidRequerimientoId").val();
            }
        },
        columns: [
            { "title" : "N°",
                "width" : "40px",
                "data": "numItem",
                "orderable": false
            },
            { "title" : "TIPO", "width" : "70px", "data": "tipo", "orderable": false },
            { "title" : "OBSERVACION", "width" : "140px", "data": "observacion", "orderable": false },
            { "title" : "FORMATO", "width" : "50px", "data": "formato", "orderable": false },
            { "title" : "REGISTRADO POR", "width" : "120px", "data": "registradoPor", "orderable": false },
            {
                "title": "OPCIONES",
                "class": '',
                "width": "50px",
                "orderable": false,
                "data": null,
                "render" : function (data, type, row) {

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

            }
        ]
    });
}

//***************************** ITEMS **************************************************************//

function verRequerimientoItem(requerimientoItemId) {
    console.log("ver requerimientoItemId:" + requerimientoItemId);
    $.ajax({
        type: 'get',
        url: contextPath + 'requerimiento/items/get/' + requerimientoItemId,
        success: function(response) {
            console.log(response);
            $("#requerimientoItemModal").replaceWith(response);
            //requerimientoItemFormSettings();
        },
        complete: function(response) {
            $("#requerimientoItemModalTitle").text("VER ITEM");
            $("#requerimientoItemModal").modal("show");

            $('#requerimientoItemForm #descripcion').prop( "disabled", true );
            $('#requerimientoItemForm #parametroIdCategoriaId').prop( "disabled", true );
            $('#requerimientoItemForm #cantidad').prop( "disabled", true );
            $('#requerimientoItemForm #precio').prop( "disabled", true );
            $('#requerimientoItemForm #total').prop( "disabled", true );
            $('#requerimientoItemForm #detalle').prop( "disabled", true );

             var $btnAceptar = $('#requerimientoItemForm #btnAceptar');


             $btnAceptar.hide();


        }
    });
}

function editarRequerimientoItem(requerimientoItemId) {
    console.log("editar requerimientoItemId:" + requerimientoItemId);
    $.ajax({
        type: 'get',
        url: contextPath + 'requerimiento/items/get/' + requerimientoItemId,
        success: function(response) {
            console.log(response);
            $("#requerimientoItemModal").replaceWith(response);
            requerimientoItemFormSettings();
        },
        complete: function(response) {
            $("#requerimientoItemModalTitle").text("EDITAR ITEM");
            $("#requerimientoItemModal").modal("show");
        }
    });
}
function eliminarRequerimientoItem(requerimientoItemId) {
    console.log("eliminarRequerimientoItem requerimientoItemId:" + requerimientoItemId);
    swal({
        title: "Eliminar",
        text: '¿Est\u00E1 seguro de eliminar el Item?',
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
                        $.blockUI({ message: '<h1><img src="img/busy.gif" />Cargando...</h1>' });
                    },
                    url : contextPath + 'requerimiento/items/eliminar/' + requerimientoItemId ,
                    success : function(response) {
                        if (response.status == 'SUCCESS') {
                            swal({
                                title : "&Eacute;xito",
                                text: 'Item eliminado',
                                type : "success",
                                timer : 3000,
                                confirmButtonText : "Aceptar"
                            }).catch(swal.noop);
                            $('#requerimientoItemsTable').DataTable().ajax.reload();
                        } else if (response.status == 'ERROR') {
                            swal({
                                title : "Error",
                                text: 'Error al eliminar Item: ' + response.message,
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

function requerimientoItemFormSettings(){
	console.log("requerimientoItemFormSettings");

    $("#requerimientoItemForm").bootstrapValidator({
        feedbackIcons : {
            valid : 'glyphicon glyphicon-ok',
            invalid : 'glyphicon glyphicon-remove',
            validating : 'glyphicon glyphicon-refresh'
        },
        fields : {
            'descripcion' : {
                validators : {
                    notEmpty : {
                        message : 'El campo Descripcion es obligatorio'
                    },
                    stringLength : {
                        max : 100,
                        message : 'La Descripcion es m\u00E1ximo 100 caracteres'
                    }
                }
            },
            'parametroIdCategoriaId' : {
                validators : {
                    notEmpty : {
                        message : 'El campo Categoria es obligatorio'
                    }
                }
            },
            'cantidad' : {
                validators : {
                    notEmpty : {
                        message : 'El campo Cantidad es obligatorio'
                    },
                    stringLength : {
                        max : 10,
                        message : 'La Cantidad es m\u00E1ximo 10 caracteres'
                    },
                    regexp: {
                        regexp: /^[0-9]+$/,
                        message: 'Solo N&uacute;meros enteros'
                    }
                }
            },
            'precio' : {
                validators : {
                    notEmpty : {
                        message : 'El campo Precio es obligatorio'
                    },
                    stringLength : {
                        max : 12,
                        message : 'El Precio es m\u00E1ximo 12 caracteres'
                    },
                    regexp: {
                        regexp: /^([0-9]{1,10}(\.[0-9]{1,2})?)$/,
                        message: 'Solo N&uacute;meros enteros o con dos decimales'
                    }
                }
            }
        }
    }).on('success.form.bv', function(e, data) {
        console.log("success validation item form");
        e.preventDefault();
        var $form = $(e.target);
        main.toUpperCaseInputs();
        $.ajax({
            type : $form.attr('method'),
            url : $form.attr('action'),
            data : $form.serialize(),
            beforeSend: function(){
                $.blockUI({ message: '<h1><img src="img/busy.gif" />Procesando...</h1>' });
            },
            success : function(response) {
                console.log("respuesta:");
                console.log(response);

                if (response.status == 'SUCCESS') {
                    swal({
                        title : "&Eacute;xito",
                        text: response.message,
                        type : "success",
                        timer : 3000,
                        confirmButtonText : "Aceptar"
                    }).catch(swal.noop);
                    $("#requerimientoItemModal").modal("hide");
                    cargarReqItems();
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
        }); //end ajax

    });
}

$(document).on('change', '#requerimientoItemForm #cantidad', function() {
    console.log("change cantidad");
    var input = $(this).val();

    console.log(input);
    var inputPrecio = $('#requerimientoItemForm #precio').val();

    var cantidad = parseInt(input);
    if(isNaN(cantidad)){
        cantidad = 0;
    }

    var precio = parseInt(inputPrecio);
    if(isNaN(precio)){
        precio = 0;
    }

    var total = cantidad * precio;
    console.log("total:" + total);
    $('#requerimientoItemForm #total').val(total);
});

// $('#requerimientoItemForm #cantidad').on('keyup', function(e) {
//     console.log("change cantidad");
//     var input = e.target.value;
//     console.log(input);
//     var inputPrecio = $('#requerimientoItemForm #precio').val();
//
//     var cantidad = parseInt(input);
//     if(isNaN(cantidad)){
//         cantidad = 0;
//     }
//
//     var precio = parseInt(inputPrecio);
//     if(isNaN(precio)){
//         precio = 0;
//     }
//
//     var total = cantidad * precio;
//     $('#requerimientoItemForm #total').val(total);
//
// });

$(document).on('change', '#requerimientoItemForm #precio', function() {
    console.log("change precio");
    var input = $(this).val();

    console.log(input);

    var precio = parseInt(input);
    console.log("precio:" + precio);
    if(isNaN(precio)){
        precio = 0;
    }


    var cantidad = parseInt($('#requerimientoItemForm #cantidad').val());
    console.log("cantidad:" + cantidad);
    if(isNaN(cantidad)){
        cantidad = 0;
    }

    var total = cantidad * precio;
    console.log("total:" + total);
    $('#requerimientoItemForm #total').val(total);

});


//****************************** ADJUNTOS ********************************************************//
$("#btnAgregarAdjunto").click(function() {
    var idReq = $("#requerimientoEditForm #hidRequerimientoId").val();
    console.log("agregarAdjunto..");
    console.log(idReq);

    $.ajax({
        type : 'get',
        url: contextPath + 'requerimiento/adjuntos/get/-1',
        success : function(response) {
            $("#requerimientoAdjuntoModal").replaceWith(response);
            $("#requerimientoAdjuntoForm #actualizaAdjDiv").css("display", "none");
            $("#requerimientoAdjuntoForm #adjuntoDiv").css("display", "");

            $("#requerimientoAdjuntoForm #actualizarAdjunto").prop("checked", true);
            requerimientoAdjuntoFormSettings();
        },
        complete : function(response) {
            $("#requerimientoAdjuntoModalTitle").text("AGREGAR ARCHIVO ADJUNTO");
            $("#requerimientoAdjuntoModal").modal("show");
            $('#requerimientoAdjuntoForm #hidRequerimientoId').val(idReq);
            $("#requerimientoAdjuntoForm").bootstrapValidator('revalidateField', 'archivo');
        }
    });


});


function verRequerimientoAdjunto(id) {
    console.log("verRequerimientoAdjunto id :" + id);
    $.ajax({
        type: 'get',
        url: contextPath + 'requerimiento/adjuntos/ver/' + id,
        success: function(response) {
            $("#requerimientoAdjuntoVerModal").replaceWith(response);
            $("#requerimientoAdjuntoVerForm #actualizaAdjDiv").css("display", "");
        },
        complete: function(response) {
            $("#requerimientoAdjuntoVerModal").modal("show");
        }
    });
}

function editarRequerimientoAdjunto(id) {
    console.log("editarRequerimientoAdjunto id :" + id);
    $.ajax({
        type: 'get',
        url: contextPath + 'requerimiento/adjuntos/get/' + id,
        success: function(response) {
            $("#requerimientoAdjuntoModal").replaceWith(response);
            requerimientoAdjuntoFormSettings();
            $("#requerimientoAdjuntoForm #actualizaAdjDiv").css("display", "");

        },
        complete: function(response) {
            $("#requerimientoAdjuntoModalTitle").text("EDITAR ARCHIVO ADJUNTO");
            $("#requerimientoAdjuntoModal").modal("show");
            $("#requerimientoAdjuntoForm").bootstrapValidator('revalidateField', 'archivo');
        }
    });
}

function eliminarRequerimientoAdjunto(id, filenameServer) {
    console.log("eliminarRequerimientoAdjunto id:" + id);
    console.log("eliminarRequerimientoAdjunto filenameServer:" + filenameServer);
    swal({
        title: "Eliminar",
        text: '¿Est\u00E1 seguro de eliminar el Archivo adjunto ?',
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
                        $.blockUI({ message: '<h1>Procesando...</h1>' });
                    },
                    url : contextPath + 'requerimiento/adjuntos/eliminar/' + id  + '?filenameServer=' + filenameServer ,
                    success : function(response) {
                        if (response.status == 'SUCCESS') {
                            swal({
                                title : "&Eacute;xito",
                                text: 'Archivo adjunto eliminado',
                                type : "success",
                                timer : 3000,
                                confirmButtonText : "Aceptar"
                            }).catch(swal.noop);
                            $('#requerimientoAdjuntosTable').DataTable().ajax.reload();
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

function descargarArchivoAdjunto(filenameServer, nombreArchivo) {
    var urlDescargar = contextPath + 'requerimiento/adjuntos/descargar/' + filenameServer + '?nombreArchivo=' + nombreArchivo;
    window.open(urlDescargar, '_blank');
}

function previsualizarArchivoAdjunto(id, formato, nombreArchivo, nombreServer) {
    var urlPrevisualizar = contextPath + 'requerimiento/adjuntos/previsualizar/' + id + '?nombreArchivo=' + nombreArchivo + '&nombreServer=' + nombreServer;
    $.blockUI({ message: '<h1>Procesando...</h1>' });
    $("#previewModal").modal("show");
    $("#previewDiv").text("Cargando...");

    console.log("formato:" + formato);

    if (formato == '.PNG' || formato == '.JPEG' || formato == '.JPG' || formato == '.GIF') {
        $("#previewDiv").text("");
        $('#previewDiv').prepend('<img class="image-responsive" src="'+urlPrevisualizar+'" />');
    } else if (formato == '.PDF') {
        PDFObject.embed(urlPrevisualizar, "#previewDiv", optionsPDFObject);
    } else {
        $("#previewDiv").text('El archivo no se puede previsualizar. Clic en descargar para obtenerlo.');
    }
    setTimeout($.unblockUI, 3000);
}

function requerimientoAdjuntoFormSettings() {
    $("#requerimientoAdjuntoForm").bootstrapValidator({
        feedbackIcons : {
            valid : 'glyphicon glyphicon-ok',
            invalid : 'glyphicon glyphicon-remove',
            validating : 'glyphicon glyphicon-refresh'
        },
        fields : {
            'parametroIdTipoAdjuntoId' : {
                validators : {
                    notEmpty : {
                        message : 'El campo Tipo de Adjunto es obligatorio'
                    }
                }
            },
            'observacion' : {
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
                            var ingresoFue = $('#requerimientoAdjuntoForm #actualizarAdjunto').is(':checked');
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
                        message: 'El archivo seleccionado excede los 10 MB'
                    },
                }
            }
        }
    }).on('success.form.bv', function(e, data) {
        console.log("grabando adjuntos....");
        e.preventDefault();
        var $form = $(e.target);
        main.toUpperCaseInputs();
        var form = $('#requerimientoAdjuntoForm')[0];
        $.ajax({
            type : $form.attr('method'),
            url : contextPath + 'requerimiento/adjuntos/grabar',
            data : new FormData(form),
            processData : false,
            contentType : false,
            cache : false,
            mimeType: 'multipart/form-data',
            success : function(response) {
                console.log("return....");
                console.log(response);

                const respuesta = JSON.parse(response);
                console.log("respuesta:");
                console.log(respuesta);

                if (respuesta.status == 'SUCCESS') {
                    swal({
                        title : "&Eacute;xito",
                        text: respuesta.message,
                        type : "success",
                        timer : 3000,
                        confirmButtonText : "Aceptar"
                    }).catch(swal.noop);
                    $("#requerimientoAdjuntoModal").modal("hide");
                    cargarReqAdjuntos();
                } else if (respuesta.status == 'ERROR') {
                    swal({
                        title : "Error",
                        text: 'Error al grabar: ' + respuesta.message,
                        type : "error",
                        confirmButtonText : "Aceptar"
                    }).catch(swal.noop);
                    console.log(response);
                }
            }
        }); //end ajax
    });
}

$(document).on("change", "#requerimientoAdjuntoForm #actualizarAdjunto", function() {
    var ad = $(this).is(':checked');
    if (ad == true) {
        $("#requerimientoAdjuntoForm #adjuntoDiv").css("display", "");
    } else {
        $("#requerimientoAdjuntoForm #adjuntoDiv").css("display", "none");
    }

    $("#requerimientoAdjuntoForm").bootstrapValidator('revalidateField', 'archivo');
});

$(document).on('change', '#requerimientoEditForm #montoTotal', function() {
    console.log("change montoTotal");
    var inputMontoTotal = $(this).val();
    console.log(inputMontoTotal);

    var mtoTotal = parseInt(inputMontoTotal);
    if(isNaN(mtoTotal)){
        mtoTotal = 0;
    }

    var inputMontoDetraccion = $('#requerimientoEditForm #montoDetraccion').val();
    var mtoDetraccion = parseInt(inputMontoDetraccion);
    if(isNaN(mtoDetraccion)){
        mtoDetraccion = 0;
    }

    var montoNeto = mtoTotal - mtoDetraccion;
    console.log("montoNeto:" + montoNeto);
    $('#requerimientoEditForm #montoNeto').val(montoNeto);
});

$(document).on('change', '#requerimientoEditForm #montoDetraccion', function() {
    console.log("change montoDetraccion");
    var inputMontoDetraccion = $(this).val();
    console.log(inputMontoDetraccion);

    var mtoDetraccion = parseInt(inputMontoDetraccion);
    if(isNaN(mtoDetraccion)){
        mtoDetraccion = 0;
    }

    var inputMontoTotal = $('#requerimientoEditForm #montoTotal').val();
    var mtoTotal = parseInt(inputMontoTotal);
    if(isNaN(mtoTotal)){
        mtoTotal = 0;
    }

    var montoNeto = mtoTotal - mtoDetraccion;
    console.log("montoNeto:" + montoNeto);
    $('#requerimientoEditForm #montoNeto').val(montoNeto);
});