// VARIABLES
var urlEndpoint;
var idUsuario;
var urlApiPrestamos;
//************************************ READY ************************************************************

$(document).ready(function() {
    console.log("LOADING MANTENIMIENTO PAGE................");
    $('[data-bs-toggle="tooltip"]').tooltip();
    urlApiPrestamos =  $('#mantenimientoFiltrosForm #hidUrlPrestamos').val();

    $.blockUI({ message: '<h1><img src="img/busy.gif" /></h1>' });
    //usuarioFormSettings(-1);
    cargarSelects();
    cargarUsuariosTable();

    $("#usuarioForm select[name='tipoUsuario']").on("change", changeTipoUsuario);
    $("#usuarioForm select[name='tipoCliente']").on("change", changeTipoCliente);

    $(document).ajaxStop($.unblockUI);

});

//******************************* FUNCIONES ******************************************************************************

function cargarSelects() {
    console.log("..cargarSelects.....");
    var filTipoUsuario = $('#mantenimientoFiltrosForm #filTipoUsuario');
    var filTipoCliente = $('#mantenimientoFiltrosForm #filTipoCliente');

    filTipoUsuario.empty().append('<option value="">- SELECCIONAR -</option>');
    filTipoCliente.empty().append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: contextPath + "mantenimiento/parametros/list/rango?codigoIni=001&codigoFin=002",
        success: function(response) {
            console.log(response);
            response.data.forEach(function(item) {
                console.log("item.codigo:" + item.codigo);
                if (item.codigo === '001') {
                    filTipoUsuario.append('<option value="' + item.parametroId + '">' + item.descripcion + '</option>');
                } else if (item.codigo === '002') {
                    filTipoCliente.append('<option value="' + item.parametroId + '">' + item.descripcion + '</option>');
                }
            });
        },
        error: function(err) {
            console.error('Error fetching data from parametros: ', err);
        }
    });
}
//**************************************************************************************************** */
function usuarioFormSettings(usuarioId) {
    console.log("usuarioFormSettings usuarioId:" + usuarioId);
    if ($('#usuarioForm').data('bootstrapValidator')) {
        console.log("bootstrapValidator ya existe, destruyendo...");
        $('#usuarioForm').bootstrapValidator('destroy');
    }
    $('#usuarioForm').bootstrapValidator({
        feedbackIcons: {
            valid: 'glyphicon glyphicon-ok',
            invalid: 'glyphicon glyphicon-remove',
            validating: 'glyphicon glyphicon-refresh'
        },
        fields: {
            tipoUsuario: {
                validators: {
                    notEmpty: {
                        message: 'El campo Tipo de usuario es obligatorio'
                    }
                }
            },
            tipoCliente: {
                validators: {
                    notEmpty: {
                        message: 'El campo Tipo de cliente es obligatorio'
                    }
                }
            },
            nombres: {
                validators: {
                    notEmpty: {
                        message: 'El campo Nombres es obligatorio'
                    },
                    stringLength: {
                        max: 50,
                        message: 'El campo Nombres debe tener menos de 50 caracteres'
                    }
                }
            },
            apellidos: {
                validators: {
                    notEmpty: {
                        message: 'El campo Apellidos es obligatorio'
                    },
                    stringLength: {
                        max: 50,
                        message: 'El campo Apellidos debe tener menos de 50 caracteres'
                    }
                }
            },
            zona: {
                validators: {
                    notEmpty: {
                        message: 'El campo Zona es obligatoria'
                    }
                }
            },
            iglesia: {
                validators: {
                    notEmpty: {
                        message: 'El campo Iglesia es obligatorio'
                    }
                }
            },
            persona: {
                validators: {
                    notEmpty: {
                        message: 'El campo Persona es obligatorio'
                    }
                }
            },
            usuario: {
                validators: {
                    notEmpty: {
                        message: 'El campo Usuario es obligatorio'
                    },
                    stringLength: {
                        max: 30,
                        message: 'El campo Usuario debe tener menos de 30 caracteres'
                    }
                }
            },
            contrasena: {
                validators: {
                    notEmpty: {
                        message: 'El campo Contraseña es obligatorio'
                    },
                    stringLength: {
                        max: 256,
                        message: 'El campo Contraseña debe tener menos de 256 caracteres'
                    }
                }
            },
            comentarios: {
                validators: {
                    stringLength: {
                        max: 500,
                        message: 'El campo Comentarios debe tener menos de 500 caracteres'
                    }
                }
            }
        }
    }).on('success.form.bv', function(e, data) {
        console.log("validacion de campos ok.....");
        e.preventDefault();
        //var usuarioModal = new bootstrap.Modal(document.getElementById('usuarioModal'));
        //usuarioModal.hide();
        $('#usuarioModal').modal('hide');

        var $form = $(e.target);
        main.toUpperCaseInputs();
        console.log("comentarios:" + $("#usuarioForm #comentarios").val());
        var tipoUsuario = $("#usuarioForm select[name='tipoUsuario']").val();
        console.log("tipoUsuario:" + tipoUsuario);
        if (parseInt(tipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_ADMINISTRATIVO) {
            //administrativo
            console.log("administrativo");
            var payload = {
                usuarioId : usuarioId,
                parametroIdTipoUsuario : parseInt($("#usuarioForm select[name='tipoUsuario']").val()),
                parametroIdTipoCliente : parseInt($("#usuarioForm select[name='tipoCliente']").val()),
                nombres : $("#usuarioForm #nombres").val(),
                apellidos : $("#usuarioForm #apellidos").val(),
                zonaId : $("#usuarioForm #zona").val(),
                congregacionId : $("#usuarioForm #iglesia").val(),
                personaId : $("#usuarioForm #persona").val(),
                codigo : $("#usuarioForm #usuario").val(),
                contrasena1 : $("#usuarioForm #contrasena").val(),
                activo : $("#usuarioForm #activo").prop("checked") ? 1 : 0,
                comentarios : $("#usuarioForm #comentarios").val()
            };
        }else if (parseInt(tipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_CLIENTE) {
            console.log("cliente");
            var payload = {
                usuarioId : usuarioId,
                parametroIdTipoUsuario : parseInt($("#usuarioForm select[name='tipoUsuario']").val()),
                parametroIdTipoCliente : parseInt($("#usuarioForm select[name='tipoCliente']").val()),
                nombres : $("#usuarioForm #zona option:selected").text(),
                apellidos : $("#usuarioForm #iglesia option:selected").text(),
                zonaId : $("#usuarioForm #zona").val(),
                congregacionId : $("#usuarioForm #iglesia").val(),
                personaId : $("#usuarioForm #persona").val(),
                codigo : $("#usuarioForm #usuario").val(),
                contrasena1 : $("#usuarioForm #contrasena").val(),
                activo : $("#usuarioForm #activo").prop("checked") ? 1 : 0,
                comentarios : $("#usuarioForm #comentarios").val()
            };
        }

        const jsonPayload = JSON.stringify(payload);
        $.ajax({
            type: 'post',
            data: jsonPayload,
            beforeSend: function(){
                $.blockUI({ message: '<h1><img src="./img/busy.gif" /></h1>' });
            },
            url: contextPath + 'mantenimiento/usuarios/register',
            dataType: 'json',
            contentType: 'application/json',
            success: function(response) {
                const jsResp = typeof response === 'string' ? JSON.parse(response) : response;
                if (jsResp.status === 'SUCCESS') {
                    swal({
                        title: "ÉXITO",
                        text: "Datos de Usuario registrados exitosamente.",
                        type: "success",
                        timer: 2500,
                        confirmButtonText: "Aceptar"
                    }).catch(swal.noop);
                    cargarUsuariosTable();
                } else {
                    console.error('Error al registrar el usuario...');

                    swal({
                        title: "Error",
                        text: "Error al registrar el usuario. Intente en unos minutos.",
                        type: "error",
                        confirmButtonText: "Aceptar"
                    }).catch(swal.noop);
                }
            },
            error: function(error) {
                console.error('Error al registrar el usuario:', error);
                swal({
                    title: "Error",
                    text: "Error al registrar el usuario. Intente en unos minutos.",
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
            }
        });
    });
}

//*****************************************************************************************************
// BUSCAR USUARIOS
$("#mantenimientoFiltrosForm #btnBuscar").click(function() {
    console.log("mantenimientoFiltrosForm btnBuscar inicio");
    cargarUsuariosTable();
});

//******************************************************************************************************************
function cargarUsuariosTable (){

    var codigo = $('#mantenimientoFiltrosForm #filUsuario').val();
    var filTipoUsuario = $('#mantenimientoFiltrosForm #filTipoUsuario').val();
    var filTipoCliente = $('#mantenimientoFiltrosForm #filTipoCliente').val();
    var tipoUsuario;
    var tipoCliente;

    if(isNaN(filTipoUsuario)){
        tipoUsuario = null;
    }else {
        tipoUsuario = parseInt( filTipoUsuario);
    }

    if(isNaN(filTipoCliente)){
        tipoCliente = null;
    }else {
        tipoCliente = parseInt( filTipoCliente);
    }



    var payload = {
        codigo : codigo,
        parametroIdTipoUsuario : tipoUsuario,
        parametroIdTipoCliente: tipoCliente
    }

    const jsonPayload = JSON.stringify(payload);
    console.log("jsonPayload:");
    console.log(jsonPayload);

    $.ajax({
        type: 'post',
        data:  jsonPayload,
        url:  contextPath + 'mantenimiento/list/users',
        dataType: 'json',
        contentType: 'application/json',
        success: function(response) {

            const respuesta = JSON.stringify(response);
            const jsResp= JSON.parse(respuesta);

            console.log("jsResp.status:" + jsResp.status);
            console.log(jsResp);

            if (jsResp.status === 'SUCCESS') {
                       var result =  jsResp.data;

                        var table = $('#usuariosTable').DataTable({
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
                                    "sFirst":    "<< Primero",
                                    "sLast":     "Ultimo >>",
                                    "sNext":     "Siguiente >",
                                    "sPrevious": "< Anterior"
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
                                    "data": "usuarioId",
                                    "orderable": false
                                },
                                { "title" : "TIPO DE USUARIO", "width" : "150px", "data": "tipoUsuario", "orderable": false },
                                { "title" : "TIPO DE CLIENTE", "width" : "180px", "data": "tipoCliente", "orderable": false },
                                { "title" : "NOMBRE PARA MOSTRAR", "width" : "260px", "data": "nombres", "orderable": false },
                                { "title" : "USUARIO", "width" : "120px", "data": "codigo", "orderable": false },
                                { "title" : "COMENTARIOS", "width" : "240px", "data": "comentarios", "orderable": false },
                                {
                                    "title": "OPCIONES",
                                    "class": '',
                                    "width": "450px",
                                    "orderable": false,
                                    "data": null,
                                    "render" : function (data, type, row) {
                                            return '<button class="btn btn-primary btn-xs"  onclick="editarUsuario(\''+data.usuarioId  +'\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i>EDITAR</button>'
                                                +  '&nbsp;' +
                                                '<button class="btn btn-primary btn-xs" onclick="eliminarUsuario(\''+ data.usuarioId + ' \', \'' + data.codigo + '\')" data-bs-toggle="tooltip" title="Eliminar"><i class="fas fa-trash"></i>ELIMINAR</button>';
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
                        }).draw();

            } else if (jsResp.status == 'ERROR') {
                swal({
                    title : "ERROR",
                    text:  "Error en Listado de Usuarios, Intente en unos minutos.",
                    type : "error",
                    confirmButtonText : "Aceptar"
                }).catch(swal.noop);
            }

        },
        error: function(xhr, status, error) {
            console.log('Error al cargar los usuarios');
            console.log(error);
            swal({
                title : "ERROR",
                text:  "Error en Listado de Usuarios, Intente en unos minutos.",
                type : "error",
                confirmButtonText : "Aceptar"
            }).catch(swal.noop);
        }
    });
}

//*************************************************************************************

$("#agregarUsuario").click(function() {
    console.log("Botón 'Agregar Usuario' clickeado");
    // Mostrar el modal
    var usuarioModal = new bootstrap.Modal(document.getElementById('usuarioModal'));
    usuarioModal.show();
    usuarioFormSettings(-1);
    // Opcional: Limpiar el formulario antes de mostrar el modal
    $('#usuarioForm')[0].reset();

    $("#usuarioModalTitle").text("AGREGAR USUARIO");
    $('#usuarioForm').bootstrapValidator("resetForm",true);

    cargarSelectsForm();
    cargarZonas();
    
    $('#usuarioForm #divTipoCliente').hide();
    $('#usuarioForm #divNombres').hide();
    $('#usuarioForm #divPersona').hide();
    $('#usuarioForm #divZona').hide();
    $("#usuarioForm #activo").prop("checked", true);
    $("#usuarioForm #activo").prop("disabled", true);
    $("#usuarioForm #contrasena").prop("disabled", false);
    const btnHabPass = $('#usuarioForm #btnHabPass');
    const btnCanPass = $('#usuarioForm #btnCanPass');
    btnHabPass.hide();
    btnCanPass.hide();
});

function editarUsuario(usuarioId) {
    console.log("editarUsuario usuarioId:" + usuarioId);
    var usuarioModal = new bootstrap.Modal(document.getElementById('usuarioModal'));

    $.ajax({
        type: 'get',
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="./img/busy.gif" /></h1>' });
        },
        url: contextPath + "mantenimiento/get/user/" + usuarioId,
        success: function(response) {
            const respuesta = JSON.stringify(response);
            const jsResp= JSON.parse(respuesta);

            console.log("jsResp.status:" + jsResp.status);
            console.log(jsResp);

            if (jsResp.status === 'SUCCESS') {
                var result =  jsResp.data;
                console.log(result);
                // Mostrar el modal
                usuarioModal.show();
                usuarioFormSettings(usuarioId);
                $('#usuarioForm')[0].reset();
                $("#usuarioModalTitle").text("EDITAR USUARIO");
                $('#usuarioForm').bootstrapValidator("resetForm",true);

                $('#usuarioForm #divtTipoCliente').hide();
                $('#usuarioForm #divNombres').hide();
                $('#usuarioForm #divZona').hide();

                $("#usuarioForm #usuario").val(result.codigo);
                $("#usuarioForm #contrasena").val(result.contrasena1);
                $("#usuarioForm #comentarios").val(result.comentarios);
                console.log("valor activo:" + result.activo);

                if(result.activo == 1) {
                    console.log("activo:1");
                    $("#usuarioForm #activo").addClass("checked");
                    $("#usuarioForm #activo").prop("checked", true).addClass("checked");
                }else if (result.activo == 0 ) {
                    console.log("activo:0");
                    $("#usuarioForm #activo").removeClass("checked");
                    $("#usuarioForm #activo").prop("checked", false);
                }

                cargarSelectsFormEdit(result);

                $("#usuarioForm #nombres").val(result.nombres);
                $("#usuarioForm #apellidos").val(result.apellidos);
                $('#usuarioForm #contrasena').prop("disabled", true);

                //if (parseInt($("#usuarioForm select[name='tipoUsuario']").val()) == CONST_ID_PARAM_TIPO_USUARIO_ADMINISTRATIVO) {
                if (result.parametroIdTipoUsuario === CONST_ID_PARAM_TIPO_USUARIO_ADMINISTRATIVO) {
                    //administrativo
                    console.log("administrativo edit");
                    $("#divNombres").show();
                    $("#divZona").hide();
                    $("#divTipoCliente").hide();
                    $("#divPersona").hide();
                    $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'nombres', true);
                    $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'apellidos', true);
                    $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'tipoCliente', false);
                    $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'zona', false);
                    $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'iglesia', false);
                    $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'persona', false);
                    $("#usuarioForm #tipoCliente").val("");
                    $("#usuarioForm #zona").val("");
                    $("#usuarioForm #iglesia").val("");
                    $("#usuarioForm #persona").val("");
                    $('#usuarioForm #usuario').prop("disabled", false);
                }
                else if (result.parametroIdTipoUsuario === CONST_ID_PARAM_TIPO_USUARIO_CLIENTE) {
                    //cliente
                    console.log("cliente edit");
                    $("#divTipoCliente").show();
                    $("#divZona").show();
                    $("#divNombres").hide();
                    $("#usuarioForm #nombres").val("");
                    $("#usuarioForm #apellidos").val("");
                    $('#usuarioForm #usuario').prop("disabled", true);
                    cargarZonasEdit(result);
                    //changeZonaEdit(result);
                    cargarCongregacionesEdit(result);
                    changeIglesiaEdit(result);
                    $("#usuarioForm #persona").val(result.personaId);

                    var tipoCliente  = $("#usuarioForm select[name='tipoCliente']").val();
                    console.log("tipoCliente edit:" + tipoCliente);
                    if (parseInt(tipoCliente) == CONST_ID_PAR_TIPO_CLIENTE_PERSONA) {
                        $("#divPersona").show();
                        $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'persona', true);
                    }else {
                        $("#divPersona").hide();
                        $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'persona', false);
                    }
                    $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'nombres', false);
                    $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'apellidos', false);
                    $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'tipoCliente', true);
                    $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'zona', true);
                    $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'iglesia', true);

                    //
                    $('#usuarioForm #tipoUsuario').prop("disabled", true);
                    $('#usuarioForm #tipoCliente').prop("disabled", true);
                    $('#usuarioForm #zona').prop("disabled", true);
                    $('#usuarioForm #iglesia').prop("disabled", true);
                    $('#usuarioForm #persona').prop("disabled", true);

                }
            } else if (jsResp.status == 'ERROR') {
                swal({
                    title : "ERROR",
                    text:  "Error en la carga de datos del usuario, Intente en unos minutos.",
                    type : "error",
                    confirmButtonText : "Aceptar"
                }).catch(swal.noop);
            }
        },
        error: function(xhr, status, error) {
            console.log('Error al cargar los datos del usuario');
            swal({
                title : "ERROR",
                text:  "Error en la carga de datos del usuario, Intente en unos minutos.",
                type : "error",
                confirmButtonText : "Aceptar"
            }).catch(swal.noop);
        },
        complete: function() {
            $.unblockUI();
        }
    });
}

function eliminarUsuario(usuarioId, codigo) {
    if (codigo.trim().toUpperCase() === "ADMIN") {
        swal({
            title: "Advertencia",
            text: "El usuario ADMIN no se puede eliminar.",
            type: "warning",
            confirmButtonText: "Aceptar"
        });
        return;
    }
    swal({
        title: "¿Está seguro?",
        text: "¿Desea eliminar el usuario " + codigo.trim() + "?",
        type: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, eliminar",
        cancelButtonText: "Cancelar"
    }).then(
        function (isConfirm) {
            if (isConfirm) {
                $.ajax({
                    type: 'post',
                    url: contextPath + 'mantenimiento/usuarios/delete',
                    data: JSON.stringify({ usuarioId: parseInt(usuarioId) }),
                    contentType: 'application/json',
                    dataType: 'json',
                    success: function(response) {
                        const jsResp = typeof response === 'string' ? JSON.parse(response) : response;
                        if (jsResp.status === 'SUCCESS') {
                            swal({
                                title: "Eliminado",
                                text: "Usuario eliminado correctamente.",
                                timer: 2500,
                                type: "success",
                                confirmButtonText: "Aceptar"
                            }).catch(swal.noop);
                            cargarUsuariosTable();

                        } else {
                            swal({
                                title: "Error",
                                text: "No se pudo eliminar el usuario.",
                                type: "error",
                                confirmButtonText: "Aceptar"
                            });
                        }
                    },
                    error: function() {
                        swal({
                            title: "Error",
                            text: "Error al eliminar el usuario. Intente en unos minutos.",
                            type: "error",
                            confirmButtonText: "Aceptar"
                        });
                    }
                });// end ajax
            }
        }

    ).catch(swal.noop);
}
/******************************************************************************************************************/
function cargarSelectsForm() {

    var filTipoUsuario = $('#usuarioForm #tipoUsuario');
    var filTipoCliente = $('#usuarioForm #tipoCliente');

    filTipoUsuario.empty().append('<option value="">- SELECCIONAR -</option>');
    filTipoCliente.empty().append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: contextPath + "mantenimiento/parametros/list/rango?codigoIni=001&codigoFin=002",
        success: function(response) {

            const respuesta = JSON.stringify(response);
            const jsonResponse= JSON.parse(respuesta);

            console.log("jsonResponse.status:" + jsonResponse.status);
            console.log(jsonResponse);

            jsonResponse.data.forEach(function(item) {
                if (item.codigo === '001') {
                    filTipoUsuario.append('<option value="' + item.parametroId + '">' + item.descripcion + '</option>');
                } else if (item.codigo === '002') {
                    filTipoCliente.append('<option value="' + item.parametroId + '">' + item.descripcion + '</option>');
                }
            });
        },
        error: function(err) {
            console.error('Error fetching data from parametros: ', err);
        }
    });
}

function cargarZonas() {
    var filZona = $('#usuarioForm #zona');
    filZona.empty().append('<option value="">- SELECCIONAR -</option>');
    $.ajax({
        type: 'get',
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

//**********************************************************************************************************************
function changeTipoUsuario() {  
    console.log("change tipo usuario");  
    const valorSeleccionado = $("#usuarioForm select[name='tipoUsuario']").val();
    if (parseInt(valorSeleccionado) == CONST_ID_PARAM_TIPO_USUARIO_ADMINISTRATIVO) {  
      //administrativo    
      $("#divNombres").show();
      $("#divZona").hide();      
      $("#divTipoCliente").hide();
      $("#divPersona").hide();   
      $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'nombres', true);
      $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'apellidos', true);
      $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'tipoCliente', false);
      $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'zona', false);
      $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'iglesia', false);
      $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'persona', false);      
      $("#usuarioForm #tipoCliente").val("");
      $("#usuarioForm #zona").val("");
      $("#usuarioForm #iglesia").val("");
      $("#usuarioForm #persona").val("");
      $('#usuarioForm #usuario').prop("disabled", false);     
    } else if (parseInt(valorSeleccionado) == CONST_ID_PARAM_TIPO_USUARIO_CLIENTE) {
       //cliente 
       $("#divTipoCliente").show();
       $("#divZona").show();
       $("#divNombres").hide();
       $("#usuarioForm #nombres").val("");
       $("#usuarioForm #apellidos").val("");

       $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'nombres', false);
        $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'apellidos', false);
        $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'tipoCliente', true);
        $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'zona', true);
        $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'iglesia', true);
        //$('#usuarioForm').bootstrapValidator('enableFieldValidators', 'persona', true);                 
    }

    // Revalidar el formulario
    $('#usuarioForm').bootstrapValidator('revalidateField', 'tipoUsuario');

}

function changeTipoCliente() {
    console.log("change tipo Cliente");
    const valorSeleccionado = $("#usuarioForm select[name='tipoCliente']").val();
    if (parseInt(valorSeleccionado) == CONST_ID_PAR_TIPO_CLIENTE_CONGREGACION) {
        //congregacion
        $("#divPersona").hide();
        $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'persona', false);
        $("#usuarioForm #persona").val("");
    } else if (parseInt(valorSeleccionado) == CONST_ID_PAR_TIPO_CLIENTE_PERSONA) {
        //persona 
        $("#divPersona").show();
        $('#usuarioForm').bootstrapValidator('enableFieldValidators', 'persona', true); 
    }

    // Revalidar el formulario
    $('#usuarioForm').bootstrapValidator('revalidateField', 'tipoCliente');
    $('#usuarioForm #usuario').prop("disabled", true);
}

//******************************************************************************************************** */
$("#usuarioForm select[name='zona']").on("change", function() {
    console.log("change zona");
    var zonaId = $(this).val();
    var iglesiaSelect = $("#usuarioForm #iglesia");
    iglesiaSelect.empty().append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: urlApiPrestamos + "/iglesias/get/lista/byzona/" + zonaId,
        beforeSend: function(){          
            $.blockUI({ message: '<h1><img src="./img/busy.gif" /></h1>' });
        },
        success: function(response) {
            response.forEach(function(item) {
                iglesiaSelect.append('<option value="' + item.CongregacionId + '">' + item.Nombre + '</option>');
            });
        },
        error: function(err) {
            console.error('Error fetching data from iglesias: ', err);
        }
    });
});

$("#usuarioForm select[name='iglesia']").on("change", function() {
    console.log("change iglesia");
    var iglesiaId = $(this).val();
    var personaSelect = $("#usuarioForm #persona");
    personaSelect.empty().append('<option value="">- SELECCIONAR -</option>');
    $.ajax({
        type: 'get',
        url: urlApiPrestamos + "/iglesias/get/responsable/" + iglesiaId,
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="./img/busy.gif" /></h1>' });
        },
        success: function(response) {
            console.log("response:");
            console.log(response);
                       
            var responsable = response; 
            var tipoCliente  = $("#usuarioForm select[name='tipoCliente']").val();
            if (parseInt(tipoCliente) == CONST_ID_PAR_TIPO_CLIENTE_PERSONA) {
                personaSelect.append('<option selected value="' + responsable.PastorId + '">' + responsable.PASTOR + '</option>');
                $("#usuarioForm #usuario").val(responsable.DNI);
            }else if (parseInt(tipoCliente) == CONST_ID_PAR_TIPO_CLIENTE_CONGREGACION){
                $("#usuarioForm #usuario").val(responsable.Codigo);
            }
        },
        error: function(err) {
            console.error('Error fetching data from iglesias: ', err);
        }
    });
});

$("#usuarioForm select[name='tipoCliente']").on("change", function() {
    var tipoCliente = $('#tipoCliente').val();
    if (parseInt(tipoCliente) == CONST_ID_PAR_TIPO_CLIENTE_CONGREGACION) {
        // Acción para tipoCliente 1
        $("#usuarioForm #usuario").val("");
        $("#usuarioForm #persona").val("");
    }else if (parseInt(tipoCliente) == CONST_ID_PAR_TIPO_CLIENTE_PERSONA) {
        // Acción para tipoCliente 2
        $("#usuarioForm #usuario").val("");
        $("#usuarioForm #persona").val("");
    }
    $("#usuarioForm #iglesia").val("");
});


//******************************************************************************************************************

function habilitarPassword(habilitar) {
    event.preventDefault();
    var input = document.getElementById('contrasena');
    if (habilitar) {
        input.removeAttribute('disabled');
        input.focus();
    } else {
        input.setAttribute('disabled', 'disabled');
        $('#usuarioForm #contrasena').val("*********************************************************************************************************");
    }
}

function cargarSelectsFormEdit(result) {
    console.log("cargarSelectsFormEdit");
    var filTipoUsuario = $('#usuarioForm #tipoUsuario');
    var filTipoCliente = $('#usuarioForm #tipoCliente');

    filTipoUsuario.empty().append('<option value="">- SELECCIONAR -</option>');
    filTipoCliente.empty().append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: contextPath + "mantenimiento/parametros/list/rango?codigoIni=001&codigoFin=002",
        success: function(response) {

            const respuesta = JSON.stringify(response);
            const jsonResponse= JSON.parse(respuesta);

            console.log("jsonResponse.status:" + jsonResponse.status);
            console.log(jsonResponse);

            jsonResponse.data.forEach(function(item) {
                if (item.codigo === '001') {
                    if(item.parametroId ==  result.parametroIdTipoUsuario ){
                        filTipoUsuario.append('<option selected value="' + item.parametroId + '">' + item.descripcion + '</option>');
                    }else {
                        filTipoUsuario.append('<option value="' + item.parametroId + '">' + item.descripcion + '</option>');
                    }

                } else if (item.codigo === '002') {
                    if(item.parametroId ==  result.parametroIdTipoCliente ){
                        filTipoCliente.append('<option selected value="' + item.parametroId + '">' + item.descripcion + '</option>');
                    }else {
                        filTipoCliente.append('<option value="' + item.parametroId + '">' + item.descripcion + '</option>');
                    }

                }
            });
        },
        error: function(err) {
            console.error('Error fetching data from parametros: ', err);
        }
    });
}

function cargarZonasEdit(result) {
    console.log("cargarZonasEdit");
    var filZona = $('#usuarioForm #zona');
    filZona.empty().append('<option value="">- SELECCIONAR -</option>');
    $.ajax({
        type: 'get',
        url: urlApiPrestamos + "/iglesias/get/lista/zonas",
        success: function(response) {
            response.forEach(function(item) {
                if(item.ZonaId ==  result.zonaId ) {
                    filZona.append('<option selected value="' + item.ZonaId + '">' + item.ZONA + '</option>');
                }else {
                    filZona.append('<option value="' + item.ZonaId + '">' + item.ZONA + '</option>');
                }
            });

        },
        error: function(err) {
            console.error('Error fetching data from zonas: ', err);
        }
    });
}

function cargarCongregacionesEdit(result) {
    console.log("cargarCongregacionesEdit");
    console.log("result: ");
    console.log(result);
    var iglesiaSelect = $('#usuarioForm #iglesia');
    iglesiaSelect.empty().append('<option value="">- SELECCIONAR -</option>');
    var zonaId = result.zonaId;

    $.ajax({
        type: 'get',
        url: urlApiPrestamos + "/iglesias/get/lista/byzona/" + zonaId,
        success: function(response) {
            console.log("response cargarCongregacionesEdit: ");
            console.log(response);
            response.forEach(function(item) {
                if (item.CongregacionId == result.congregacionId) {
                    console.log("item.CongregacionId == result.congregacionId");
                    iglesiaSelect.append('<option selected value="' + item.CongregacionId + '">' + item.Nombre + '</option>');
                } else {
                    console.log("item.CongregacionId != result.congregacionId");
                    iglesiaSelect.append('<option value="' + item.CongregacionId + '">' + item.Nombre + '</option>');
                }
            });

        },
        error: function(err) {
            console.error('Error fetching data from iglesias: ', err);
        }
    });
}

function changeIglesiaEdit(result) {
    console.log("change iglesia edit");
    console.log("result: ");
    console.log(result);
    var iglesiaId = result.congregacionId;
    var personaSelect = $("#usuarioForm #persona");
    personaSelect.empty().append('<option value="">- SELECCIONAR -</option>');
    $.ajax({
        type: 'get',
        url: urlApiPrestamos + "/iglesias/get/responsable/" + iglesiaId,
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="./img/busy.gif" /></h1>' });
        },
        success: function(response) {
            console.log("response changeIglesiaEdit:");
            console.log(response);

            var responsable = response;
            var tipoCliente  = result.parametroIdTipoCliente;
            console.log("tipoCliente edit:" + tipoCliente);
            if (parseInt(tipoCliente) == CONST_ID_PAR_TIPO_CLIENTE_PERSONA) {
                console.log("tipoCliente edit: persona");
                $("#usuarioForm #divPersona").show();
                personaSelect.append('<option selected value="' + responsable.PastorId + '">' + responsable.PASTOR + '</option>');
                $("#usuarioForm #usuario").val(responsable.DNI);
            }else if (parseInt(tipoCliente) == CONST_ID_PAR_TIPO_CLIENTE_CONGREGACION){
                $("#usuarioForm #usuario").val(responsable.Codigo);
            }
        },
        error: function(err) {
            console.error('Error fetching data from iglesias: ', err);
        }
    });
    //end ajax
}

function changeZonaEdit(result){
    console.log("change changeZonaEdit");
    var zonaId = result.zonaId;
    var iglesiaSelect = $("#usuarioForm #iglesia");
    iglesiaSelect.empty().append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: urlApiPrestamos + "/iglesias/get/lista/byzona/" + zonaId,
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="./img/busy.gif" /></h1>' });
        },
        success: function(response) {
            response.forEach(function(item) {
                iglesiaSelect.append('<option value="' + item.CongregacionId + '">' + item.Nombre + '</option>');
            });
        },
        error: function(err) {
            console.error('Error fetching data from iglesias: ', err);
        }
    });
}