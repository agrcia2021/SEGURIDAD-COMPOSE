var urlPrestamosMs;
var prestamoId;
var prestamoCodigo;
var estado;
var cronogramaTable;
var cronogramaId;
var fechaVencimientoCuota;
var idParametroTipoUsuario;

$(document).ready(function() {
    console.log("prestamo cronograama page ready....");
    $('[data-bs-toggle="tooltip"]').tooltip();
    urlPrestamosMs =  $('#prestamoFiltrosCronogramaForm #hidUrlPrestamos').val();
    prestamoId = $('#hidPrestamoId').val();
    prestamoCodigo = $('#hidPrestamoCodigo').val();
    console.log("prestamoId: " + prestamoId);
    console.log("prestamoCodigo: " + prestamoCodigo);
    estado = sessionStorage.getItem("EstadoPrestamo");
    idParametroTipoUsuario = sessionStorage.getItem("SessionIdParametroTipoUsuario");

    $('#prestamoCodigoSpan').text(prestamoCodigo);
    $('#success-alert-listado-cuotas').hide();
    $('#divBotonesReporte').hide();
    if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_ADMINISTRATIVO) {
        cargarCronogramasPrestamo(prestamoId);
    }else if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_CLIENTE) {
        cargarCronogramasPrestamoCliente(prestamoId);
        $('#prestamoFiltrosCronogramaForm #agregarCronograma').hide();
        $('#prestamoFiltrosCronogramaForm #btnActualizarListado').hide();

    }
});

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

function actualizarMensajeSeleccionCronograma() {
    console.log("actualizarMensajeSeleccionCronograma....");
    var table = $('#cronogramaTable').DataTable();
    var rowCount = table.data().count();
    console.log("Row count in cronogramaTable: " + rowCount);


    var totalFilas = table.data().length;
    console.log("Total de filas:", totalFilas);
    var tf = table.rows().count();
    console.log("Total de filas2:", tf);

    if (totalFilas > 0) {
        $('#divSelCronograna').show();
    } else {
        $('#divSelCronograna').hide();
    }
}

function cargarCronogramasPrestamo(prestamoId) {
    console.log("cargando cronogramas de prestamo con id: " + prestamoId);
    $.ajax({
        url: urlPrestamosMs + '/prestamo-cronograma/listAll/by-prestamo/' + prestamoId,
        type: 'get',
        contentType: 'application/json',
        //data: JSON.stringify({ prestamoId: prestamoId }),
        beforeSend: function() {
            $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Cargando...</h1>' });
        },
        success: function(response) {
            console.log("Response from cronograma list: ", response);
            cronogramaTable = $('#cronogramaTable').DataTable({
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
                data: response,
                scrollX : true,
                pageLength: 10,
                bDestroy: true,
                bFilter: false,
                bLengthChange: false,
                columns: [
                    { "title" : "N°",
                        "width" : "20px",
                        "data": "NroCuotas",
                        "orderable": false
                    },
                    { title: 'CÓDIGO', width : '150px', data: 'Codigo' },
                    {
                        title: 'FECHA DE INICIO DE PAGO',
                        width : '160px',
                        data: null,
                        render: function(data) {
                            return data.DiaInicio + '/' + data.MesInicio + '/' + data.AnioInicio;
                        }
                    },
                    { title: 'MONTO PRÉSTAMO $', width : '150px', data: 'MontoDolares' },
                    { title: 'MONTO PRÉSTAMO S/', width : '150px', data: 'MontoSoles' },
                    { title: 'NRO DE CUOTAS', width : '70px', data: 'NroCuotas' },
                    { title: 'MONTO MENSUAL', width : '150px', data: 'CuotaMensual' },
                    {
                        title: 'TIPO DE MONEDA',
                        width : '140px',
                        data: null,
                        render: function(data) {
                            return data.ParametroIdTipoMonedaId == 14 ? 'SOLES' : (data.ParametroIdTipoMonedaId == 15 ? 'DOLARES' : '');
                        }
                    },
                    {
                        title: 'SITUACION',
                        width : '130px',
                        data: null,
                        render: function(data) {
                            return data.Situacion === '000' ? 'GENERADO' : (data.Situacion === '001' ? 'EN PROCESO DE GENERACION' : '');
                        }
                    },
                    {
                        title: 'ESTADO',
                        width : '100px',
                        data: null,
                        render: function(data) {
                            return data.Estado == 'A' ? 'ACTIVO' : (data.Estado == 'C' ? 'COMPRA DEUDA' : 'INACTIVO');
                        }
                    },
                    {
                        title: 'OPCIONES',
                        width : '270px',
                        data: null,
                        orderable: false,
                        render: function(data) {
                            return '<button class="btnVerCronograma btn btn-primary btn-xs" type="button" data-id="'+data.PrestamoCronogramaId+'" data-bs-toggle="tooltip" title="Ver"><i class="fas fa-eye"></i>VER</button>'
                            + '&nbsp;&nbsp;' +
                            '<button class="btnEliminarCronograma btn btn-warning btn-xs" type="button" data-id="'+data.PrestamoCronogramaId+'"  data-bs-toggle="tooltip" title="Eliminar"><i class="fas fa-trash"></i>ELIMINAR</button>';
                        }
                    }
                ]
            });

            cronogramaTable.on('order.dt search.dt', function () {
                var i = 1;
                cronogramaTable
                    .cells(null, 0, { search: 'applied', order: 'applied' })
                    .every(function (cell) {
                        this.data(i++);
                    });
            })
                .draw();

            actualizarMensajeSeleccionCronograma();


        },
        error: function(err) {
            console.error('Error al cargar cronograma:', err);
            swal({
                title : "Error",
                text: 'Error al cargar Cronograma. Intente en unos minutos.',
                type : "error",
                confirmButtonText : "Aceptar"
            }).catch(swal.noop);
        },
        complete: function() {
            $.unblockUI();
        }
    });
}


$("#regresarBtn").click(function() {
    window.location.href = contextPath + 'prestamos';
});

function mostrarAgregarCronogramaModal() {
    console.log("mostrarAgregarCronogramaModal");
    var paramTipoFondoPrestamo = sessionStorage.getItem("ParametroIdFondoPrestamoId");
    var compraDeuda = sessionStorage.getItem("CompraDeuda");
    
    console.log("paramTipoFondoPrestamo: " + paramTipoFondoPrestamo);
    console.log("CompraDeuda: " + compraDeuda);
    console.log("estadoPrestamo: " + estado);

    var table = $('#cronogramaTable').DataTable();
    var rowCount = table.data().count();

    if (rowCount > 0) {
        if(paramTipoFondoPrestamo == CONST_ID_PAR_FONDO_PRESTAMO_FN) {
            swal({
            title: "Advertencia",
            text: "Ya se encuentra registrado un Cronograma para el Préstamo.",
            type: "warning",
            confirmButtonText: "Aceptar"
            }).catch(swal.noop);
            return;
        } else if (paramTipoFondoPrestamo == CONST_ID_PAR_FONDO_PRESTAMO_BANCARIO) {
                if (compraDeuda == CONST_ID_CRON_INACTIVO || compraDeuda == false) {
                    swal({
                    title: "Advertencia",
                    text: "No se puede agregar un Cronograma para el Préstamo porque no tiene activado la Compra de Deuda.",
                    type: "warning",
                    confirmButtonText: "Aceptar"
                    }).catch(swal.noop);
                    return;
                }    
        } 
        
    }
    console.log("mostrarAgregarCronogramaModal");
    var modal = new bootstrap.Modal(document.getElementById('prestamoCronogramaModal'));
    modal.show();
    $('#prestamoCronogramaForm #codigoPrestamo').val(prestamoCodigo);
    var paramTipoMoneda = sessionStorage.getItem("TipoMonedaId");
    var TipoDeCambio = sessionStorage.getItem("TipoDeCambio");
    var PrecioDolares = sessionStorage.getItem("PrecioDolares");
    var PrecioSoles = sessionStorage.getItem("PrecioSoles");
    

    console.log("paramTipoMoneda: " + paramTipoMoneda);
    console.log("TipoDeCambio: " + TipoDeCambio);
    console.log("PrecioDolares: " + PrecioDolares);
    console.log("PrecioSoles: " + PrecioSoles);
    $('#prestamoCronogramaForm #montoDolares').val(PrecioDolares);
    $('#prestamoCronogramaForm #montoSoles').val(PrecioSoles);
    $("#prestamoCronogramaModalTitle").text("AGREGAR CRONOGRAMA");
    cargarSelectTipoMoneda(paramTipoMoneda)
    cronogramaFormSettings(-1);
    $('#prestamoCronogramaForm').bootstrapValidator('enableFieldValidators', 'interesMensual', false);
    $('#prestamoCronogramaForm #aplicaInteres').prop('checked', false);
    $('#prestamoCronogramaForm #interesMensual').val('').prop('disabled', true);
    $('#prestamoCronogramaForm #montoTotal').val('');
    $('#prestamoCronogramaForm #cuotaPagar').val('');
    $('#prestamoCronogramaForm #numCuotas').val('').prop('disabled', false);
    $('#prestamoCronogramaForm #anio').val('').prop('disabled', false);
    $('#prestamoCronogramaForm #mes').val('').prop('disabled', false);
    $('#prestamoCronogramaForm #dia').val('').prop('disabled', false);
}

function cargarSelectTipoMoneda(paramTipoMoneda) {
    console.log("cargando select tipo de moneda con paramTipoMoneda: " + paramTipoMoneda);
    var $select = $('#prestamoCronogramaForm #parametroIdTipoMoneda');
    $select.empty();
    $select.append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: urlPrestamosMs + "/parametros/list/get/between?codigoini=004&codigofin=004",
        dataType: 'json',
        beforeSend: function() {
            $('#prestamoCronogramaForm #tipoMoneda').prop('disabled', true);
        },
        success: function(response) {
            console.log("Respuesta de tipos de moneda:", response);
            $.each(response, function(i, item) {
                console.log("Item ParametroId: " + item.ParametroId + ", Descripcion: " + item.Descripcion);
                console.log(item);
                if(item.ParametroId ==  paramTipoMoneda ){
                    console.log("1");
                    $select.append('<option selected value="' + item.ParametroId + '">' + item.Descripcion + '</option>');
                } else {
                    console.log("2");
                    $select.append('<option value="' + item.ParametroId + '">' + item.Descripcion + '</option>');
                }

            });
        },
        error: function() {
            console.error('Error al cargar tipos de moneda');
        },
        complete: function() {
            $('#prestamoCronogramaForm #tipoMoneda').prop('disabled', false);
        }
    });
}


//*************************************************************************************************************
function cronogramaFormSettings(idCronograma) {

    console.log("cronogramaFormSettings idCronograma: " + idCronograma);
    if ($('#prestamoCronogramaForm').data('bootstrapValidator')) {
        console.log("bootstrapValidator ya existe, destruyendo...");
        $('#prestamoCronogramaForm').bootstrapValidator('destroy');
    }

    $('#prestamoCronogramaForm').bootstrapValidator({
        feedbackIcons: {
            valid: 'fa fa-check',
            invalid: 'fa fa-times',
            validating: 'fa fa-refresh'
        },
        fields: {
            numCuotas: {
                validators: {
                    notEmpty: {
                        message: 'El número de cuotas es obligatorio'
                    },
                    integer: {
                        message: 'Debe ingresar un número entero'
                    },
                    greaterThan: {
                        value: 1,
                        message: 'Debe ser mayor que 0'
                    }
                }
            },
            interesMensual: {
                validators: {
                    notEmpty: {
                        message: 'El interés mensual es obligatorio'
                    },
                    numeric: {
                        message: 'Debe ingresar un valor numérico'
                    },
                    greaterThan: {
                        value: 1,
                        message: 'Debe ser mayor que 0'
                    },
                    between: {
                        min: 0.01,
                        max: 100.00,
                        message: 'Debe estar entre 0.01 y 100.00'
                    }
                }
            },
            anio: {
                validators: {
                    notEmpty: {
                        message: 'El año es obligatorio'
                    },
                    integer: {
                        message: 'Debe ingresar un año válido'
                    },
                    between: {
                        min: 2000,
                        max: 2100,
                        message: 'Debe estar entre 2000 y 2100'
                    }
                }
            },
            mes: {
                validators: {
                    notEmpty: {
                        message: 'El mes es obligatorio'
                    },
                    integer: {
                        message: 'Debe ingresar un mes válido'
                    },
                    between: {
                        min: 1,
                        max: 12,
                        message: 'El mes debe estar entre 1 y 12'
                    }
                }
            },
            dia: {
                validators: {
                    notEmpty: {
                        message: 'El día es obligatorio'
                    },
                    integer: {
                        message: 'Debe ingresar un día válido'
                    },
                    between: {
                        min: 1,
                        max: 31,
                        message: 'El día debe estar entre 1 y 31'
                    }
                }
            }
        }
    }).on('success.form.bv', function(e) {
        console.log("validacion de campos ok");
        e.preventDefault();


        const payload = {
            PrestamoId: prestamoId,
            ParametroIdTipoMonedaId: parseInt($('#prestamoCronogramaForm #parametroIdTipoMoneda').val()),
            MontoDolares: parseFloat($('#prestamoCronogramaForm #montoDolares').val()) || 0,
            MontoSoles: parseFloat($('#prestamoCronogramaForm #montoSoles').val()) || 0,
            NroCuotas: parseInt($('#prestamoCronogramaForm #numCuotas').val()) || 0,
            AplicaInteres: $('#prestamoCronogramaForm #aplicaInteres').is(':checked'),
            Interes: parseFloat($('#prestamoCronogramaForm #interesMensual').val()) || 0,
            MontoTotal: parseFloat($('#prestamoCronogramaForm #montoTotal').val()) || 0,
            CuotaMensual: parseFloat($('#prestamoCronogramaForm #cuotaPagar').val()) || 0,
            AnioInicio: parseInt($('#prestamoCronogramaForm #anio').val()) || 0,
            MesInicio: parseInt($('#prestamoCronogramaForm #mes').val()) || 0,
            DiaInicio: parseInt($('#prestamoCronogramaForm #dia').val()) || 0,
            UsuarioCreacion: parseInt($('#prestamoCronogramaForm #hidUsuarioId').val())
        };
        console.log("Payload a enviar:", payload);

        $('#prestamoCronogramaModal').modal('hide');

        $.ajax({
            url: urlPrestamosMs + "/prestamo-cronograma/insert",
            type: 'post',
            contentType: 'application/json',
            data: JSON.stringify(payload),
            beforeSend: function() {
                $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Grabando...</h1>' });
            },
            success: function(response) {
                swal({
                    title: "Éxito",
                    text: 'Cronograma guardado correctamente. Espere unos minutos y vuelva a actualizar el listado.',
                    type: "success",
                    timer: 4000,
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);

                cargarCronogramasPrestamo(payload.PrestamoId);
            },
            error: function(err) {
                swal({
                    title: "Error",
                    text: 'Error al guardar cronograma. Intente en unos minutos.',
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
                console.error('Error al guardar cronograma:', err);
            },
            complete: function() {
                $.unblockUI();
            }
        });
    });// end bootstrapValidator success.form.bv
}

//*************************************************************************************************************
function calcularMontosPrestamoCronograma() {
    console.log("calcularMontosPrestamoCronograma : ");
    var tipoMoneda = $('#prestamoCronogramaForm #parametroIdTipoMoneda').val();
    var montoDolares = parseFloat($('#prestamoCronogramaForm #montoDolares').val()) || 0;
    var montoSoles = parseFloat($('#prestamoCronogramaForm #montoSoles').val()) || 0;
    var numCuotas = parseInt($('#prestamoCronogramaForm #numCuotas').val()) || 0;
    var interesMensual = parseFloat($('#prestamoCronogramaForm #interesMensual').val()) || 0;

    var montoBase = (parseInt(tipoMoneda) == CONST_ID_PAR_TIPO_MONEDA_SOLES) ? montoSoles : montoDolares;
    var cuotaPagar = 0;
    var montoTotal = 0;

    if (numCuotas > 0) {
        if (!interesMensual || interesMensual === 0) {
            montoTotal = montoBase;
            cuotaPagar = montoTotal / numCuotas;
        } else {
            var cuotaSinInteres = montoBase / numCuotas;
            var montoInteresMensual = cuotaSinInteres * interesMensual / 100;
            cuotaPagar = cuotaSinInteres + montoInteresMensual;
            montoTotal = cuotaPagar * numCuotas;
        }
    }

    $('#prestamoCronogramaForm #montoTotal').val(montoTotal.toFixed(2));
    $('#prestamoCronogramaForm #cuotaPagar').val(cuotaPagar.toFixed(2));
}

//*************************************************************************************************************

$('#prestamoCronogramaForm #aplicaInteres').change(function() {
    console.log("aplicaInteres changed: " + $(this).is(':checked'));
    if ($(this).is(':checked')) {
        $('#prestamoCronogramaForm #interesMensual').prop('disabled', false);
        $('#prestamoCronogramaForm').bootstrapValidator('enableFieldValidators', 'interesMensual', true);
    } else {
        $('#prestamoCronogramaForm #interesMensual').val('').prop('disabled', true);
        $('#prestamoCronogramaForm').bootstrapValidator('enableFieldValidators', 'interesMensual', false);
        calcularMontosPrestamoCronograma();
    }
});

// Invoca el cálculo al modificar numCuotas
$('#prestamoCronogramaForm #numCuotas').on('keyup', function() {
    calcularMontosPrestamoCronograma();
});

// Invoca el cálculo al modificar interesMensual
$('#prestamoCronogramaForm #interesMensual').on('keyup', function() {
    calcularMontosPrestamoCronograma();
});

// Invoca el cálculo al cambiar el estado del checkbox aplicaInteres
$('#prestamoCronogramaForm #aplicaInteres').on('change', function() {
    calcularMontosPrestamoCronograma();
});


// Evento al seleccionar una fila de cronogramaTable
$(document).on('click', '#cronogramaTable tbody tr', function() {
    var table = $('#cronogramaTable').DataTable();
    var data = table.row(this).data();
    console.log("Data de la fila seleccionada1:", data);
    var idCronograma = data.PrestamoCronogramaId;

    cronogramaId = idCronograma;

    // unselect
    if ($(this).hasClass('selected')) {
        $(this).removeClass('selected');
        console.log("Fila deseleccionada con idCronograma: " + idCronograma);
        $('#success-alert-listado-cuotas').hide();
        $('#divCronogramaCuotas').hide();

    }
    // select
    else {
        cronogramaTable.$('tr.selected').removeClass('selected');
        $(this).addClass('selected');
        console.log("Fila seleccionada con idCronograma: " + idCronograma);
        $('#divCronogramaCuotas').show();
        $.ajax({
            url: urlPrestamosMs + '/prestamo-cuotas/list/' + idCronograma,
            type: 'get',
            contentType: 'application/json',
            beforeSend: function(){
                $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Cargando...</h1>' });
            },
            success: function (result) {
                console.log("results for cuotas table:");
                console.log(result);

                $('#success-alert-listado-cuotas').show();

                var table = $('#cuotasTable').DataTable({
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

                        { "title" : "NRO DE CUOTA", "width" : "150px", "data": "NroCuota", "orderable": false },
                        { "title" : "FECHA DE VENCIMIENTO",
                            "width" : "250px",
                            "data": null,
                            "orderable": false ,
                            "render" : function (data, type, row) {
                                return main.toFormatDateDDMMYYYY(data.FechaVencimiento)
                            }
                        },
                        { "title" : "CUOTA A PAGAR",
                          "width" : "130px",
                          "data": null,
                          "orderable": false,
                          "render": function (data, type, row) {
                                return data.CuotaMensual.toFixed(2);
                            }
                        },
                        {
                            "title": "OPCIONES",
                            "class": '',
                            "width": "480px",
                            "orderable": false,
                            "data": null,
                            "render" : function (data, type, row) {
                                if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_ADMINISTRATIVO) {
                                    return '<button class="btn btn-primary btn-xs" type="button" onclick="editarCuota(\''+data.PrestamoCuotasId  + '\', \''+data.NroCuota +'\', \''+data.FechaVencimiento +'\', \''+data.CuotaMensual + '\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i>EDITAR</button>';
                                }else if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_CLIENTE) {
                                    return '<button class="btn btn-primary btn-xs" type="button" onclick="editarCuota(\''+data.PrestamoCuotasId  + '\', \''+data.NroCuota +'\', \''+data.FechaVencimiento +'\', \''+data.CuotaMensual + '\')" data-bs-toggle="tooltip" title="Ver"><i class="fas fa-eye"></i>VER</button>';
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

                if(table.rows().data().length > 0) {
                   // $('#success-alert-listado-cuotas').hide();
                    console.log("tabla con data")
                    $('#divBotonesReporte').show();
                }else{
                    $('#divBotonesReporte').hide();
                }
            },
            error: function(err) {
                console.error('Error fetching data from cuotas: ', err);
                swal({
                    title: "Error",
                    text: "No se pudieron cargar las cuotas. Intente en unos minutos.",
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
            },
            complete: function() {
                $.unblockUI();
            }
        });
    }



});

//*************************************************************************************************************
function editarCuota(prestamoCuotasId, nroCuota, fechaVencimiento, cuotaMensual) {
    console.log("Editando cuota:", {prestamoCuotasId, nroCuota, fechaVencimiento, cuotaMensual});

    // Mostrar el modal
    var modal = new bootstrap.Modal(document.getElementById('prestamoCuotaModal'));
    modal.show();

    // Setear los valores en los campos del modal
    $('#prestamoCuotaForm #numeroCuota').val(nroCuota);
    //var fec = main.toFormatDateYYYYMMDD(fechaVencimiento);
    fechaVencimientoCuota = fechaVencimiento;
    $('#prestamoCuotaForm #fechaVencimiento').val(main.toFormatDateYYYYMMDD(fechaVencimiento));
    //$('#prestamoCuotaForm #fechaVencimiento').val(fechaVencimiento);
    $('#prestamoCuotaForm #montoCuota').val(cuotaMensual);

    if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_CLIENTE) {
        $('#prestamoCuotaForm input, #prestamoCuotaForm select, #prestamoCuotaForm textarea').prop('disabled', true);
        $('#prestamoCuotaForm #btnGrabar').prop('disabled', true);
        $("#prestamoCuotaModalTitle").text("VER CUOTA");
    }else if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_ADMINISTRATIVO) {
        prestamoCuotaFormSettings(prestamoCuotasId);
        $("#prestamoCuotaModalTitle").text("EDITAR CUOTA");
    }



}


function prestamoCuotaFormSettings(prestamoCuotasId) {
    console.log("prestamoCuotaFormSettings idCuota: " + prestamoCuotasId);
    if ($('#prestamoCuotaForm').data('bootstrapValidator')) {
        console.log("bootstrapValidator ya existe, destruyendo...");
        $('#prestamoCuotaForm').bootstrapValidator('destroy');
    }

    $('#prestamoCuotaForm').bootstrapValidator({
        feedbackIcons: {
            valid : 'glyphicon glyphicon-ok',
            invalid : 'glyphicon glyphicon-remove',
            validating : 'glyphicon glyphicon-refresh'
        },
        fields: {
            numeroCuota: {
                validators: {
                    notEmpty: {
                        message: 'El número de cuota es obligatorio'
                    },
                    integer: {
                        message: 'Debe ingresar un número entero'
                    }
                }
            },
            fechaVencimiento: {
                validators: {
                    notEmpty: {
                        message: 'La fecha de vencimiento es obligatoria'
                    },
                    date: {
                        format: 'DD/MM/YYYY',
                        message: 'La fecha debe estar en formato DD/MM/YYYY'
                    }
                }
            },
            montoCuota: {
                validators: {
                    notEmpty: {
                        message: 'El monto de la cuota es obligatorio'
                    },
                    numeric: {
                        message: 'Debe ingresar un valor numérico'
                    },
                    greaterThan: {
                        value: 0,
                        message: 'Debe ser mayor que 0'
                    }
                }
            }
        }
    }).on('success.form.bv', function(e) {
        e.preventDefault();

        console.log("Validación de campos de cuota exitosa");
        console.log("fecha vencimiento:" + $('#prestamoCuotaForm #fechaVencimiento').val());

        //fechaVencimientoCuota
        //valida que $('#prestamoCuotaForm #fechaVencimiento').val() este en el rango de 7 dias antes y 7 dias despues de la variable fechaVencimientoCuota
        var fechaVencimientoCuotaDate = new Date(fechaVencimientoCuota);
        var fechaVencimientoCuotaDatePlus7Days = new Date(fechaVencimientoCuotaDate.getTime() + 7 * 24 * 60 * 60 * 1000);
        var fechaVencimientoCuotaDateMinus7Days = new Date(fechaVencimientoCuotaDate.getTime() - 7 * 24 * 60 * 60 * 1000);
        var fechaVencimientoCuotaForm = new Date($('#prestamoCuotaForm #fechaVencimiento').val());


        if (fechaVencimientoCuotaForm < fechaVencimientoCuotaDateMinus7Days || fechaVencimientoCuotaForm > fechaVencimientoCuotaDatePlus7Days) {
            swal({
                title: "Error",
                text: "La fecha de vencimiento debe estar entre 7 dias antes y 7 dias despues de la fecha de vencimiento original.",
                type: "error",
                confirmButtonText: "Aceptar"
            }).catch(swal.noop);
            return;
        }else {
            const payload = {
                PrestamoCuotasId: parseInt(prestamoCuotasId),
                NroCuota: parseInt($('#prestamoCuotaForm #numeroCuota').val()),
                FechaVencimiento: $('#prestamoCuotaForm #fechaVencimiento').val(),
                CuotaMensual: parseFloat($('#prestamoCuotaForm #montoCuota').val()) || 0,
                UserId: parseInt($('#prestamoCuotaForm #hidUsuarioId').val())
            };

            console.log("Payload a enviar update cuota:", payload);

            $('#prestamoCuotaModal').modal('hide');

            $.ajax({
                url: urlPrestamosMs + "/prestamo-cuotas/update/" + prestamoCuotasId,
                type: 'post',
                contentType: 'application/json',
                data: JSON.stringify(payload),
                beforeSend: function() {
                    $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Actualizando...</h1>' });
                },
                success: function(response) {
                    console.log("Response from server:", response);

                    swal({
                        title: "Éxito",
                        text: 'Cuota actualizada exitosamente',
                        type: "success",
                        timer: 4000,
                        confirmButtonText: "Aceptar"
                    }).catch(swal.noop);
                    // Recargar la tabla de cuotas
                    //var table = $('#cuotasTable').DataTable();
                    //$('#prestamoForm #divCronogramas').hide();
                    //recargar la pagina
                    //location.reload();
                    recargarCuotasTable();

                },
                error: function(err) {
                    console.error('Error al actualizar cuota:', err);
                    swal({
                        title: "Error",
                        text: 'Error al actualizar cuota. Intente en unos minutos.',
                        type: "error",
                        confirmButtonText: "Aceptar"
                    }).catch(swal.noop);
                },
                complete: function() {
                    $.unblockUI();
                }
            });
        }


    }); 
}


$(document).on('click', '#btnActualizarListado', function() {
    console.log("btnActualizarListado");
    cargarCronogramasPrestamo(prestamoId);
});

//*************************************************************************************************************
$(document).on('click', '#cronogramaTable tbody .btnVerCronograma', function() {
    console.log("btnVerCronograma");
    var idCronograma = $(this).attr('data-id');
    console.log("idCronograma a ver: " + idCronograma);
    // Show the modal
    var modal = new bootstrap.Modal(document.getElementById('prestamoCronogramaModal'));
    modal.show();
    $("#prestamoCronogramaModalTitle").text("VER CRONOGRAMA");

    // Disable all fields in the form
    $('#prestamoCronogramaForm input, #prestamoCronogramaForm select').prop('disabled', true);

    // Make AJAX call to fetch data
    $.ajax({
        url: urlPrestamosMs + "/prestamo-cronograma/get/id/" + idCronograma,
        type: 'get',
        contentType: 'application/json',
        beforeSend: function() {
            $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Cargando...</h1>' });
        },
        success: function(response) {
            var $select = $('#prestamoCronogramaForm #parametroIdTipoMoneda');
            $select.empty();
            if (response.ParametroIdTipoMonedaId ==CONST_ID_PAR_TIPO_MONEDA_DOLARES) {
                $select.append('<option value="15">DOLARES</option>');
            }else {
                $select.append('<option value="14">SOLES</option>');
            }
            var interes = response.AplicaInteres;
            console.log("aplica interes: " + interes);
            if(interes == true){
                $('#prestamoCronogramaForm #aplicaInteres').prop('checked', true);
            }else {
                $('#prestamoCronogramaForm #aplicaInteres').prop('checked', false);
            }

            //$('#prestamoCronogramaForm #aplicaInteres').prop('checked', false);
            $('#prestamoCronogramaForm #btnGrabarCronograma').prop('disabled', true);
            // Populate the form fields with the retrieved data
            $('#prestamoCronogramaForm #codigoPrestamo').val(response.Codigo);
            $('#prestamoCronogramaForm #montoDolares').val(response.MontoDolares);
            $('#prestamoCronogramaForm #montoSoles').val(response.MontoSoles);
            $('#prestamoCronogramaForm #numCuotas').val(response.NroCuotas);
            $('#prestamoCronogramaForm #interesMensual').val(response.Interes);
            $('#prestamoCronogramaForm #montoTotal').val(response.MontoTotal);
            $('#prestamoCronogramaForm #cuotaPagar').val(response.CuotaMensual);
            $('#prestamoCronogramaForm #dia').val(response.DiaInicio);
            $('#prestamoCronogramaForm #mes').val(response.MesInicio);
            $('#prestamoCronogramaForm #anio').val(response.AnioInicio);
        },
        error: function(err) {
            console.error('Error fetching data:', err);
            swal({
                title: "Error",
                text: 'Error al cargar los datos del cronograma. Intente en unos minutos.',
                type: "error",
                confirmButtonText: "Aceptar"
            }).catch(swal.noop);
        },
        complete: function() {
            $.unblockUI();
        }
    });
});


$(document).on('click', '#cronogramaTable tbody .btnEliminarCronograma', function() {
    console.log("btnEliminarCronograma");
    var idCronograma = $(this).attr('data-id');
    console.log("idCronograma a eliminar: " + idCronograma);

    //verifica estado del prestamo
    if (estado == CONST_DESC_ESTADO_PRESTAMO_EN_PROCESO ) {

        var paramTipoFondoPrestamo = sessionStorage.getItem("ParametroIdFondoPrestamoId");
        if(paramTipoFondoPrestamo == CONST_ID_PAR_FONDO_PRESTAMO_FN) {
            swal({
                title: "Advertencia",
                text: "No se puede eliminar el Cronograma porque tienes Cuotas pagadas.",
                type: "warning",
                confirmButtonText: "Aceptar"
            }).catch(swal.noop);
            return;
        } else if (paramTipoFondoPrestamo == CONST_ID_PAR_FONDO_PRESTAMO_BANCARIO) {

            //invoca al servicio para verificar si el cronograma tiene cuotas pagadas
            $.ajax({
                url: urlPrestamosMs + '/prestamo-cronograma/count/cuotas-pagadas/' + idCronograma,
                type: 'get',
                contentType: 'application/json',
                beforeSend: function() {
                    $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Verificando...</h1>' });
                },
                success: function(response) {
                    console.log("Response from tiene cuotas pagadas:", response);
                    var cuotasPagadas = parseInt(response);
                    if (cuotasPagadas > 0) {
                        console.log("Cronograma tiene cuotas pagadas..");
                        swal({
                            title: "Advertencia",
                            text: "No se puede eliminar el Cronograma porque tiene Cuotas pagadas.",
                            type: "warning",
                            confirmButtonText: "Aceptar"
                        }).catch(swal.noop);
                    } else {
                        console.log("Cronograma no tiene cuotas pagadas..");
                        // Proceder a eliminar el cronograma
                        //mostar mensaje de confirmacion antes de eliminar
                        swal({
                            title: "Eliminar",
                            text: '¿Est\u00E1 seguro de eliminar el Cronograma?',
                            type: "question",
                            showCancelButton: true,
                            confirmButtonColor: "#dd6b55",
                            confirmButtonText: "Si",
                            cancelButtonText: "No"
                        }).then(
                            function (isConfirm) {
                                if (isConfirm) {
                                    $.ajax({
                                        url: urlPrestamosMs + '/prestamo-cronograma/delete/' + idCronograma,
                                        type: 'post',
                                        data: JSON.stringify({ UsuarioModificacion: parseInt($('#hidUsuarioId').val()) }),
                                        contentType: 'application/json',
                                        beforeSend: function() {
                                            $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Eliminando...</h1>' });
                                        },
                                        success: function(response) {
                                            swal({
                                                title: "Éxito",
                                                text: 'Cronograma eliminado exitosamente',
                                                type: "success",
                                                timer: 3000,
                                                confirmButtonText: "Aceptar"
                                            }).catch(swal.noop);
                                            $('#success-alert-listado-cuotas').hide();
                                            $('#divCronogramaCuotas').hide();
                                            $('#cuotasTable').hide();
                                            cargarCronogramasPrestamo(prestamoId);
                                        },
                                        error: function(err) {
                                            console.error('Error al eliminar cronograma:', err);
                                            swal({
                                                title: "Error",
                                                text: 'Error al eliminar cronograma. Intente en unos minutos.',
                                                type: "error",
                                                confirmButtonText: "Aceptar"
                                            }).catch(swal.noop);
                                        },
                                        complete: function() {
                                            $.unblockUI();
                                        }
                                    });
                                }
                            }
                        ).catch(swal.noop);
                    }
                },
                error: function(err) {
                    console.error('Error al verificar cuotas pagadas:', err);
                    swal({
                        title: "Error",
                        text: 'Error al verificar cuotas pagadas. Intente en unos minutos.',
                        type: "error",
                        confirmButtonText: "Aceptar"
                    }).catch(swal.noop);
                },
                complete: function() {
                    $.unblockUI();
                }
            });
        }
    }else if (estado == CONST_DESC_ESTADO_PRESTAMO_NUEVO) {

        swal({
            title: "Eliminar",
            text: '¿Est\u00E1 seguro de eliminar el Cronograma?',
            type: "question",
            showCancelButton: true,
            confirmButtonColor: "#dd6b55",
            confirmButtonText: "Si",
            cancelButtonText: "No"
        }).then(
            function (isConfirm) {
                if (isConfirm) {
                    $.ajax({
                        url: urlPrestamosMs + '/prestamo-cronograma/delete/' + idCronograma,
                        type: 'post',
                        data: JSON.stringify({ UsuarioModificacion: parseInt($('#hidUsuarioId').val()) }),
                        contentType: 'application/json',
                        beforeSend: function() {
                            $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Eliminando...</h1>' });
                        },
                        success: function(response) {
                            swal({
                                title: "Éxito",
                                text: 'Cronograma eliminado correctamente',
                                type: "success",
                                timer: 3000,
                                confirmButtonText: "Aceptar"
                            }).catch(swal.noop);
                            $('#success-alert-listado-cuotas').hide();
                            $('#divCronogramaCuotas').hide();
                            $('#cuotasTable').hide();
                            cargarCronogramasPrestamo(prestamoId);
                        },
                        error: function(err) {
                            console.error('Error al eliminar cronograma:', err);
                            swal({
                                title: "Error",
                                text: 'Error al eliminar cronograma. Intente en unos minutos.',
                                type: "error",
                                confirmButtonText: "Aceptar"
                            }).catch(swal.noop);
                        },
                        complete: function() {
                            $.unblockUI();
                        }
                    });
                }
            }
        ).catch(swal.noop);
    }//end if

});

function recargarCuotasTable() {
    console.log("recargarCuotasTable....")
    console.log(this.cronogramaId);


    $.ajax({
        url: urlPrestamosMs + '/prestamo-cuotas/list/' + this.cronogramaId,
        type: 'get',
        contentType: 'application/json',
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Cargando...</h1>' });
        },
        success: function (result) {
            console.log("results for cuotas table:");
            console.log(result);

            $('#success-alert-listado-cuotas').show();

            var table = $('#cuotasTable').DataTable({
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

                    { "title" : "NRO DE CUOTA", "width" : "150px", "data": "NroCuota", "orderable": false },
                    { "title" : "FECHA DE VENCIMIENTO",
                        "width" : "250px",
                        "data": null,
                        "orderable": false ,
                        "render" : function (data, type, row) {
                            return main.toFormatDateDDMMYYYY(data.FechaVencimiento)
                        }
                    },
                    { "title" : "CUOTA A PAGAR",
                        "width" : "130px",
                        "data": null,
                        "orderable": false,
                        "render": function (data, type, row) {
                            return data.CuotaMensual.toFixed(2);
                        }
                    },
                    {
                        "title": "OPCIONES",
                        "class": '',
                        "width": "480px",
                        "orderable": false,
                        "data": null,
                        "render" : function (data, type, row) {
                            return '<button class="btn btn-primary btn-xs" type="button" onclick="editarCuota(\''+data.PrestamoCuotasId  + '\', \''+data.NroCuota +'\', \''+data.FechaVencimiento +'\', \''+data.CuotaMensual + '\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i>EDITAR</button>';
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
        },
        error: function(err) {
            console.error('Error fetching data from cuotas: ', err);
            swal({
                title: "Error",
                text: "No se pudieron cargar las cuotas. Intente en unos minutos.",
                type: "error",
                confirmButtonText: "Aceptar"
            }).catch(swal.noop);
        },
        complete: function() {
            $.unblockUI();
        }
    });
}


//*************************************************** CRONOGRAMAS CLIENTE ***************************************************//
function cargarCronogramasPrestamoCliente(prestamoId) {
    console.log("cargando cronogramas DE CLIENTE de prestamo con id: " + prestamoId);
    $.ajax({
        url: urlPrestamosMs + '/prestamo-cronograma/listAll/by-prestamo/' + prestamoId,
        type: 'get',
        contentType: 'application/json',
        //data: JSON.stringify({ prestamoId: prestamoId }),
        beforeSend: function() {
            $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Cargando...</h1>' });
        },
        success: function(response) {
            console.log("Response from cronograma list: ", response);
            cronogramaTable = $('#cronogramaTable').DataTable({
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
                data: response,
                scrollX : true,
                pageLength: 10,
                bDestroy: true,
                bFilter: false,
                bLengthChange: false,
                columns: [
                    { "title" : "N°",
                        "width" : "20px",
                        "data": "NroCuotas",
                        "orderable": false
                    },
                    { title: 'CÓDIGO', width : '150px', data: 'Codigo' },
                    {
                        title: 'FECHA DE INICIO DE PAGO',
                        width : '160px',
                        data: null,
                        render: function(data) {
                            return data.DiaInicio + '/' + data.MesInicio + '/' + data.AnioInicio;
                        }
                    },
                    { title: 'MONTO PRÉSTAMO $', width : '150px', data: 'MontoDolares' },
                    { title: 'MONTO PRÉSTAMO S/', width : '150px', data: 'MontoSoles' },
                    { title: 'NRO DE CUOTAS', width : '70px', data: 'NroCuotas' },
                    { title: 'MONTO MENSUAL', width : '150px', data: 'CuotaMensual' },
                    {
                        title: 'TIPO DE MONEDA',
                        width : '140px',
                        data: null,
                        render: function(data) {
                            return data.ParametroIdTipoMonedaId == 14 ? 'SOLES' : (data.ParametroIdTipoMonedaId == 15 ? 'DOLARES' : '');
                        }
                    },
                    {
                        title: 'SITUACION',
                        width : '130px',
                        data: null,
                        render: function(data) {
                            return data.Situacion === '000' ? 'GENERADO' : (data.Situacion === '001' ? 'EN PROCESO DE GENERACION' : '');
                        }
                    },
                    {
                        title: 'ESTADO',
                        width : '100px',
                        data: null,
                        render: function(data) {
                            return data.Estado == 'A' ? 'ACTIVO' : (data.Estado == 'C' ? 'COMPRA DEUDA' : 'INACTIVO');
                        }
                    },
                    {
                        title: 'OPCIONES',
                        width : '270px',
                        data: null,
                        orderable: false,
                        render: function(data) {
                            return '<button class="btnVerCronograma btn btn-primary btn-xs" type="button" data-id="'+data.PrestamoCronogramaId+'" data-bs-toggle="tooltip" title="Ver"><i class="fas fa-eye"></i>VER</button>';
                        }
                    }
                ]
            });

            cronogramaTable.on('order.dt search.dt', function () {
                var i = 1;
                cronogramaTable
                    .cells(null, 0, { search: 'applied', order: 'applied' })
                    .every(function (cell) {
                        this.data(i++);
                    });
            })
                .draw();

            actualizarMensajeSeleccionCronograma();


        },
        error: function(err) {
            console.error('Error al cargar cronograma:', err);
            swal({
                title : "Error",
                text: 'Error al cargar Cronograma. Intente en unos minutos.',
                type : "error",
                confirmButtonText : "Aceptar"
            }).catch(swal.noop);
        },
        complete: function() {
            $.unblockUI();
        }
    });
}

//***************** reporte ******************************************************************************************//
function verReporteCronogramaPagosPdf() {
    console.log("verReporteCronogramaPagosPdf.......");
    var url = contextPath + 'reportes/cronogramapagos/ver/' + prestamoId;
    sessionStorage.setItem("PrestamoCodigo", prestamoCodigo);
    sessionStorage.setItem("TipoReporte", "1");
    window.open(url);
}
