var urlPrestamosMs;
var prestamoId;
var prestamoCodigo;
var estado;
var idParametroTipoUsuario;
var montoPrestado;
var cuotasPagadas;
var montoPagado;
var saldoRestante;

//*********************************************************************************************************************
$(document).ready(function() {
    console.log("prestamo pago cuotas page ready....");
    $('[data-bs-toggle="tooltip"]').tooltip();
    urlPrestamosMs = $('#prestamoPagoCuotasForm #hidUrlPrestamos').val();
    prestamoId = $('#hidPrestamoId').val();
    prestamoCodigo = $('#hidPrestamoCodigo').val();
    console.log("prestamoId: " + prestamoId);
    console.log("prestamoCodigo: " + prestamoCodigo);
    estado = sessionStorage.getItem("EstadoPrestamo");
    idParametroTipoUsuario = sessionStorage.getItem("SessionIdParametroTipoUsuario");
    $('#prestamoCodigoSpan').text(prestamoCodigo);

    cargarInfoCabecera();
    cargarListadoCuotas();

    $.unblockUI();

});
MontoPrestado
//***************** reporte ******************************************************************************************//
function verReporteEstadoCuenta() {
    console.log("verReporteEstadoCuenta.......");
    var url = contextPath + 'reportes/estadocuente/ver/' + prestamoId;

    sessionStorage.setItem("PrestamoCodigo", prestamoCodigo);
    sessionStorage.setItem("MontoPrestado", montoPrestado);
    sessionStorage.setItem("CuotasPagadas", cuotasPagadas);
    sessionStorage.setItem("MontoPagado", montoPagado);
    sessionStorage.setItem("SaldoRestante", saldoRestante);
    sessionStorage.setItem("TipoReporte", "2");
    window.open(url);
}

//********************************************************************************************************************//
function cargarInfoCabecera() {
    console.log("cargarInfoCabecera");
    $.ajax({
        url: urlPrestamosMs + '/prestamo-cronograma/get/resumen/' + prestamoId,
        type: 'get',
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="../../img/busy.gif" /></h1>' });
        },
        success: function(response) {
            console.log(response);
            data = response[0];
            console.log("data info:");
            console.log(data);

            //texto de cabecera con info de prestamo
            //$('#pagoCuotasTitle').text('Monto Prestado: ' + data.MontoPrestado  + '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'  +  'Cuotas Pagadas: '  + data.CuotasPagadas + 'Monto Pagado: ' + data.MontoPagado + '    Saldo Restante: ' + data.SaldoRestante );


            const frases = [
                'Monto Prestado: ' + data.MontoPrestado,
                'Cuotas Pagadas: '  + data.CuotasPagadas,
                'Monto Pagado: ' + data.MontoPagado,
                'Saldo Restante: ' + data.SaldoRestante
            ];
            montoPrestado = data.MontoPrestado;
            cuotasPagadas = data.CuotasPagadas;
            montoPagado = data.MontoPagado;
            saldoRestante = data.SaldoRestante;

            const span = document.getElementById("pagoCuotasTitle");
            span.innerHTML = "";

            // Aplicar estilo al span
            span.style.display = "inline-block";
            span.style.borderBottom = "2px solid black"; // Línea debajo
            span.style.paddingBottom = "4px"; // Espaciado entre texto y línea

            // Insertar frases con espaciado
            frases.forEach((texto, index) => {
                const fragmento = document.createElement("span");
                fragmento.textContent = texto;
                fragmento.style.marginRight = "20px"; // Espaciado entre frases
                span.appendChild(fragmento);
            });



        },
        error: function(xhr, status, error) {
            console.error('Error fetching data from cuotas: ', error);
        }
    })
}
//********************************************************************************************************************//
function cargarListadoCuotas() {
    console.log("cargarListadoCuotas");
    $.ajax({
        url: urlPrestamosMs + '/prestamo-cronograma/get/cuotas/' + prestamoId,
        type: 'get',
        success: function(response) {
            console.log("response cargarListadoCuotas");
            console.log(response);

            var table = $('#pagoCuotasTable').DataTable({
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

                    { "title" : "NRO DE CUOTA", "width" : "150px", "data": "NroCuota", "orderable": false },
                    { "title" : "ESTADO", "width" : "110px", "data": "EstadoCuota", "orderable": false },
                    { "title" : "FECHA DE VENCIMIENTO",
                        "width" : "250px",
                        "data": null,
                        "orderable": false ,
                        "render" : function (data, type, row) {
                            return main.toFormatDateDDMMYYYY(data.FechaVencimiento)
                        }
                    },
                    { "title" : "CUOTA MENSUAL", "width" : "250px", "data": "CuotaMensual", "orderable": false },
                    { "title" : "MONTO PAGADO",
                        "width" : "250px",
                        "orderable": false,
                        "data": null,
                        "render" : function (data, type, row) {
                            if(data.FechaPago != null ) {
                                return data.MontoPagado;
                            }else {
                                return "-";
                            }
                        }
                    },
                    { "title" : "SALDO",
                        "width" : "250px",
                        "data": "Saldo",
                        "orderable": false
                    },
                    { "title" : "COD. DE OPERACION", "width" : "150px", "data": "CodOperacion", "orderable": false },
                    { "title" : "BANCO", "width" : "250px", "data": "Banco", "orderable": false },
                    { "title" : "CUENTA BANCARIA", "width" : "200px", "data": "CuentaBancaria", "orderable": false },
                    {
                        "title": "OPCIONES",
                        "class": '',
                        "width": "280px",
                        "orderable": false,
                        "data": null,
                        "render" : function (data, type, row) {
                            if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_ADMINISTRATIVO) {
                                if(data.FechaPago != null ) {
                                    return '<button class="btn btn-primary btn-xs" type="button" onclick="verPagoCuota(\''+data.PrestamoCuotasId  + '\', \''+data.NroCuota +'\', \''+data.FechaVencimiento +'\', \''+data.CuotaMensual +'\', \''+data.FechaPago +'\', \''+data.CodOperacion +'\', \''+data.Banco + '\', \''+data.CuentaBancaria +'\' , \''+data.ParametroIdTipoMonedaId  + '\' , \''+data.TipoDeCambio   + '\' , \''+data.MontoSoles + '\')" data-bs-toggle="tooltip" title="Ver"><i class="fas fa-eye"></i>VER</button>'
                                        + '&nbsp;' +
                                        '<button class="descargarAdjButton btn btn-success' +
                                        ' btn-xs"  type="button" onclick="descargarArchivoAdjunto(\'' + data.NombreServer + '\', \'' + data.NombreArchivo + '\')" role="button" data-toggle="tooltip" title="Descargar"><i class="fas fa-download">DESCARGAR</i></button>';
                                }
                            }else if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_CLIENTE) {
                                if(data.FechaPago == null ) {
                                    return '<button class="btn btn-primary btn-xs" type="button" onclick="registrarPagoCuota(\'' + data.NroCuota + '\' ,\''+ data.PrestamoCuotasId  + '\', \''+data.MontoCuotaMensual +'\', \''+data.ParametroIdTipoMonedaId +'\', \''+data.TipoDeCambio + '\')" data-bs-toggle="tooltip" title="Registar"><i class="fas fa-pencil-alt"></i>REGISTRAR PAGO</button>';
                                }else {
                                    return '<button class="btn btn-primary btn-xs" type="button" onclick="verPagoCuota(\''+data.PrestamoCuotasId  + '\', \''+data.NroCuota +'\', \''+data.FechaVencimiento +'\', \''+data.CuotaMensual +'\', \''+data.FechaPago +'\', \''+data.CodOperacion +'\', \''+data.Banco + '\', \''+data.CuentaBancaria +'\' , \''+data.ParametroIdTipoMonedaId  + '\' , \''+data.TipoDeCambio   + '\' , \''+data.MontoSoles + '\')" data-bs-toggle="tooltip" title="Ver"><i class="fas fa-eye"></i>VER</button>'
                                        + '&nbsp;' +
                                        '<button class="descargarAdjButton btn btn-success btn-xs"  type="button" onclick="descargarArchivoAdjunto(\'' + data.NombreServer + '\', \'' + data.NombreArchivo + '\')" role="button" data-toggle="tooltip" title="Descargar"><i class="fas fa-download">DESCARGAR</i></button>';
                                }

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
        },
        error: function(xhr, status, error) {
            console.error('Error obteniendo data de cuotas: ', error);
        }
    })
}
//********************************************************************************************************************//
function registrarPagoCuota(NroCuota, prestamoCuotasId, montoCuotaMensual, parametroIdTipoMonedaId, tipoDeCambio) {
    console.log("registrarPagoCuota");
    console.log("prestamoCuotasId: " + prestamoCuotasId);
    console.log("montoCuotaMensual: " + montoCuotaMensual);
    console.log("parametroIdTipoMonedaId: " + parametroIdTipoMonedaId);
    console.log("tipoDeCambio: " + tipoDeCambio);

    var nroCuota = parseInt(NroCuota, 10);
    var prevCuota = nroCuota - 1;

    if(nroCuota == 1) {
        console.log("cuota1");
        abrirModalReggistrarPago(NroCuota, prestamoCuotasId, montoCuotaMensual, parametroIdTipoMonedaId, tipoDeCambio);
    }else {
        //obtieme de la fila previa de la tabla el campo estadoCuota
        var table = $('#cronogramaTable').DataTable();

        var table = $('#pagoCuotasTable').DataTable();
        var prevRow = table.row(prevCuota - 1);
        var prevRowData = prevRow.data();
        var estadoCuota = prevRowData.EstadoCuota;
        console.log("estadoCuota: " + estadoCuota);

        if(estadoCuota == "PAGADO") {
            abrirModalReggistrarPago(NroCuota, prestamoCuotasId, montoCuotaMensual, parametroIdTipoMonedaId, tipoDeCambio);
        }else {
            swal({
                title: "Error",
                text: 'Debe pagar la Cuota anterior antes de pagar la Cuota seleccionada.',
                type: "error",
                confirmButtonText: "Aceptar"
            }).catch(swal.noop);
        }

    }

}

function abrirModalReggistrarPago(NroCuota, prestamoCuotasId, montoCuotaMensual, parametroIdTipoMonedaId, tipoDeCambio){

    var modal = new bootstrap.Modal(document.getElementById('prestamoPagoCuotaModal'));
    modal.show();

    $('#prestamoPagoCuotaForm')[0].reset();
    cargarSelects(parametroIdTipoMonedaId);
    //setea datos
    $('#prestamoPagoCuotaForm #montoCuota').val(montoCuotaMensual);
    $('#prestamoPagoCuotaForm #tipoCambio').val("");
    if(parseInt(parametroIdTipoMonedaId) == CONST_ID_PAR_TIPO_MONEDA_SOLES){
        $('#divMontoSolesCambio').hide();
    }else if(parseInt(parametroIdTipoMonedaId) == CONST_ID_PAR_TIPO_MONEDA_DOLARES){
        $('#divMontoSolesCambio').show();
    }

    prestamoPagoCuotaFormSettings(prestamoCuotasId);
    //inicializar validaciones
    $('#prestamoPagoCuotaForm').bootstrapValidator("resetForm",true);
    $("#prestamoPagoCuotaModalTitle").text("REGISTRAR PAGO DE CUOTA #" + NroCuota);
}

//**************************************************************************************************************

// funciones auxiliares
function resetSelect($sel, placeholder) {
    $sel.empty();
    $sel.append($('<option>', { value: '', text: placeholder }));
}

function loadCuentas(bancoId) {
    var $cuenta = $('#prestamoPagoCuotaForm #cuentaBancaria');
    resetSelect($cuenta, '- SELECCIONAR -');
    var url = urlPrestamosMs + '/detalle-banco/list/get/active/' + bancoId;

    $.ajax({
        url: url,
        type: 'get',
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Cargando...</h1>' });
        },
        success: function(response) {
            console.log("response cuenta bancaria: ", response);
            // response esperado: lista de { id, nombre } o { CuentaId, NombreCuenta }
            response = response || [];
            response.forEach(function(item) {
                var val = '' + item.DetalleBancoId;
                var txt = item.CuentaBancaria;

                $cuenta.append($('<option>', { value: val, text: txt }));

            });
        },
        error: function(err) {
            console.error('Error cargando cuentas bancarias:', err);
        },
        complete: function() {
            $.unblockUI();
        }
    });
}

function cargarSelects(parametroIdTipoMonedaId) {
    var $banco = $('#banco');
    var $moneda = $('#parametroIdTipoMoneda');

    // Poblar bancos
    resetSelect($banco, '- SELECCIONAR -');
    $.ajax({
        url: urlPrestamosMs + "/bancos/list/get/active",
        type: 'get',
        success: function(response) {
            console.log("response bancos: ", response);
            response = response || [];
            response.forEach(function(item) {
                var val = '' + item.BancoId;
                var txt = item.Nombre;
                $banco.append($('<option>', { value: val, text: txt }));
            });
        },
        error: function(err) {
            console.error('Error cargando bancos:', err);
        }
    });

    // Poblar  tipos de moneda
    resetSelect($moneda, '- SELECCIONAR -');

    $.ajax({
        url: urlPrestamosMs + "/parametros/list/get/bycode/" + CONST_COD_PAR_TIP_MONEDA,
        type: 'get',
        success: function(response) {
            console.log("response parametros: ", response);
            response = response || [];
            response.forEach(function(item) {
                var val = '' + item.ParametroId;
                var txt = item.Descripcion;
                if(item.ParametroId==parseInt(parametroIdTipoMonedaId)) {
                    console.log("selected");
                    $moneda.append('<option selected value="' + item.ParametroId + '">' + item.Descripcion + '</option>');
                }else {
                    console.log("not selected");
                    $moneda.append($('<option>', { value: val, text: txt }));
                }
            });
        },
        error: function(err) {
            console.error('Error cargando tipos de moneda:', err);
        }
    });



    // inicializa cuentas sin banco
    //resetSelect($cuenta, '- SELECCIONAR -');
}

// Evento: al cambiar banco, cargar cuentas asociadas

$('#prestamoPagoCuotaForm #banco').change(function() {
    console.log("banco changed: " );
    var bancoId = $(this).val();
    loadCuentas(bancoId);

});



// Configura validación y envío AJAX del formulario de pago de cuota
function prestamoPagoCuotaFormSettings(prestamoCuotasId) {
    // destruir validador previo si existe
    if ($('#prestamoPagoCuotaForm').data('bootstrapValidator')) {
        $('#prestamoPagoCuotaForm').data('bootstrapValidator').destroy();
        $('#prestamoPagoCuotaForm').off('success.form.bv');
    }

    $('#prestamoPagoCuotaForm').bootstrapValidator({
        feedbackIcons: {
            valid: 'glyphicon glyphicon-ok',
            invalid: 'glyphicon glyphicon-remove',
            validating: 'glyphicon glyphicon-refresh'
        },
        fields: {
            banco: {
                validators: {
                    notEmpty: { message: 'El campo Banco es obligatorio' }
                }
            },
            cuentaBancaria: {
                validators: {
                    notEmpty: { message: 'EL campo Cuenta bancaria es obligatorio' }
                }
            },
            codigoOperacion: {
                validators: {
                    notEmpty: { message: 'El campo Cod. Operación es obligatorio' },
                    stringLength: { max: 50, message: 'Máximo 50 caracteres' }
                }
            },
            fechaPago: {
                validators: {
                    notEmpty: { message: 'El campo Fecha de pago es obligatorio' },
                    date: { format: 'DD/MM/YYYY', message: 'Formato de fecha inválido (DD/MM/YYYY)' }
                }
            },
            archivo: {
                validators: {
                    notEmpty: {
                        message: 'El archivo es obligatorio'
                    },
                    file: {
                        extension: 'doc,docx,pdf,rtf,txt,png,jpeg,jpg,xls,xlsx',
                        type: 'application/pdf,application/msword,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/rtf,text/plain,image/jpg,image/jpeg,image/png',
                        maxSize: 10240000,
                        message: 'El archivo seleccionado no es v\u00e1lido'
                    }
                }
            },
        }
    }).on('success.form.bv', function(e) {
        e.preventDefault();

        var $form = $(this);
        var formData = new FormData();
        var bv = $form.data('bootstrapValidator');

        var parametroIdTipoMonedaId = parseInt($('#prestamoPagoCuotaForm #parametroIdTipoMoneda').val());
        var montoSoles = null;
        var montoDolares = null;
        var tipoCambio = null;
        var FALSE = "0";


        if(parametroIdTipoMonedaId == CONST_ID_PAR_TIPO_MONEDA_SOLES){
            montoSoles = parseFloat($('#prestamoPagoCuotaForm #montoCuota').val());
        }else if(parametroIdTipoMonedaId == CONST_ID_PAR_TIPO_MONEDA_DOLARES){
            montoSoles = parseFloat($('#prestamoPagoCuotaForm #montoSoles').val());
            montoDolares = parseFloat($('#prestamoPagoCuotaForm #montoCuota').val());
            tipoCambio = parseFloat($('#prestamoPagoCuotaForm #tipoCambio').val());
        }
        console.log("Cuenta bancaria id=" + $('#prestamoPagoCuotaForm #cuentaBancaria').val());
        console.log("Banco id=" + $('#prestamoPagoCuotaForm #banco').val());

        var file = $('#archivo').prop('files')[0];
        formData.append('file', file);
        formData.append('PrestamoCuotasId', parseInt(prestamoCuotasId));
        formData.append('BancoId', parseInt($('#prestamoPagoCuotaForm #banco').val()));
        formData.append('CuentaBancariaId', parseInt($('#prestamoPagoCuotaForm #cuentaBancaria').val()));
        formData.append('CodOperacion', $('#prestamoPagoCuotaForm #codigoOperacion').val());
        formData.append('ParametroIdTipoMonedaId', parseInt($('#prestamoPagoCuotaForm #parametroIdTipoMoneda').val()));
        formData.append('MontoSoles', montoSoles);
        formData.append('MontoDolares', montoDolares);
        formData.append('TipoDeCambio', tipoCambio);
        formData.append("UsuarioModificacion", parseInt($('#prestamoPagoCuotaForm #hidUsuarioId').val()));
        formData.append("Fraccionamiento", FALSE );
        formData.append('FechaPago', $('#prestamoPagoCuotaForm #fechaPago').val());

        console.log("formData:");
        console.log(formData);

        $("#prestamoPagoCuotaModal").modal("hide");

        $.ajax({
            url: urlPrestamosMs + '/prestamo-cuotas/pago/upload',
            type: 'post',
            data : formData,
            beforeSend: function() {
                $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Grabando...</h1>' });
            },
            processData : false,
            contentType : false,
            cache : false,
            mimeType: 'multipart/form-data',
            success: function(response) {
                console.log("response:");
                console.log(response);

                swal({
                    title : "&Eacute;xito",
                    text: 'Datos grabados exitosamente',
                    type : "success",
                    timer : 2500,
                    confirmButtonText : "Aceptar"
                }).catch(swal.noop);

                // refrescar listado de cuotas
                cargarListadoCuotas();
                console.log('Pago registrado correctamente');
            },
            error: function(err) {
                console.error('Error al realizar pago de cuota con adjunto:', err);
                swal({
                    title: "Error",
                    text: 'Error al realizar Pago de Cuota. Intente en unos minutos.',
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
            },
            complete: function() {
                $.unblockUI();
            }
        });
    });
}

//********************************************************************************************
$("#regresarBtn").click(function() {
    window.location.href = contextPath + 'prestamos';
});

//*********************************************************************************************

function verPagoCuota(prestamoCuotasId, NroCuota, FechaVencimiento, CuotaMensual, FechaPago,
    CodOperacion, Banco, CuentaBancaria, ParametroIdTipoMonedaId, TipoDeCambio, MontoSoles)
{
    console.log("verPagoCuota...............=");
    console.log("prestamoCuotasId=" + prestamoCuotasId);
    console.log("NroCuota=" + NroCuota);
    console.log("FechaVencimiento=" + FechaVencimiento);
    console.log("CuotaMensual=" + CuotaMensual);
    console.log("FechaPago=" + FechaPago);
    console.log("CodOperacion=" + CodOperacion);
    console.log("Banco=" + Banco);
    console.log("CuentaBancaria=" + CuentaBancaria);
    console.log("ParametroIdTipoMonedaId=" + ParametroIdTipoMonedaId);
    console.log("TipoDeCambio=" + TipoDeCambio);
    console.log("MontoSoles=" + MontoSoles);

    var modal = new bootstrap.Modal(document.getElementById('prestamoPagoCuotaModalVer'));
    modal.show();

    $('#prestamoPagoCuotaFormVer')[0].reset();
    $('#prestamoPagoCuotaFormVer #montoCuota').val(CuotaMensual);

    if(parseInt(ParametroIdTipoMonedaId) == CONST_ID_PAR_TIPO_MONEDA_SOLES){
        $('#prestamoPagoCuotaFormVer #divMontoSolesCambio').hide();
        $('#prestamoPagoCuotaFormVer #parametroIdTipoMoneda').val("SOLES (S/)");
    }else if(parseInt(ParametroIdTipoMonedaId) == CONST_ID_PAR_TIPO_MONEDA_DOLARES){
        $('#prestamoPagoCuotaFormVer #divMontoSolesCambio').show();
        $('#prestamoPagoCuotaFormVer #tipoCambio').val(TipoDeCambio);
        $('#prestamoPagoCuotaFormVer #montoSoles').val(MontoSoles);
        $('#prestamoPagoCuotaFormVer #parametroIdTipoMoneda').val("DOLARES ($)");
    }
    $('#prestamoPagoCuotaFormVer #fechaPago').val(main.toFormatDateDDMMYYYY(FechaPago));
    $('#prestamoPagoCuotaFormVer #codigoOperacion').val(CodOperacion);
    $('#prestamoPagoCuotaFormVer #banco').val(Banco);
    $('#prestamoPagoCuotaFormVer #cuentaBancaria').val(CuentaBancaria);
    $('#prestamoPagoCuotaFormVer #adjuntoDiv').hide();

    $("#prestamoPagoCuotaModalTitleVer").text("PAGO DE CUOTA #" + NroCuota);
}


function descargarArchivoAdjunto(filenameServer, nombreArchivo) {
    var urlDescargar = contextPath + 'prestamo/cuotas/descargar/' + filenameServer + '?nombreArchivo=' + nombreArchivo;
    window.open(urlDescargar, '_blank');
}