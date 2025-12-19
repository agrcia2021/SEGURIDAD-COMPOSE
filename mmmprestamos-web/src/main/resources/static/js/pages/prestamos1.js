var urlPrestamosMs;
var idPrestamo;
var idParametroTipoUsuario;
var tieneCronogramaActivo;
//*********************************************************************************************
$(document).ready(function() {
    console.log("prestamos page ready....");
    $('[data-bs-toggle="tooltip"]').tooltip();    
    urlPrestamosMs =  $('#prestamosFiltrosForm #hidUrlPrestamosMs').val();
    idParametroTipoUsuario =  $('#prestamosFiltrosForm #hidUsuarioTipo').val();
    sessionStorage.setItem("SessionIdParametroTipoUsuario", idParametroTipoUsuario);
    if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_ADMINISTRATIVO){
        cargarZonas().then(function() {
            console.log("Zonas cargadas after");
            // Una vez cargadas las zonas, intentar restaurar los filtros
            var zonaGuardada = sessionStorage.getItem('zonaFiltro');
            var iglesiaGuardada = sessionStorage.getItem('iglesiaFiltro');

            if (zonaGuardada) {
                console.log("Zona guardada: " + zonaGuardada);
                $("#prestamosFiltrosForm #filZona").val(zonaGuardada);
                // Disparar el evento change para cargar las iglesias correspondientes
                $("#prestamosFiltrosForm #filZona").trigger('change');

                // Esperar un momento para que se carguen las iglesias antes de establecer el valor
                setTimeout(() => {
                    if (iglesiaGuardada) {
                        $("#prestamosFiltrosForm #filIglesia").val(iglesiaGuardada);
                    }
                    // Cargar el listado con los filtros guardados
                    cargarListadoPrestamos();
                }, 1000);
            } else {
                // Si no hay filtros guardados, cargar el listado sin filtros
                cargarListadoPrestamos();
            }
        });
    }else if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_CLIENTE){
        $('#divAgregarPrestamo').hide();
        $('#divBusquedaPrestamos').hide();
        cargarListadoPrestamosCliente();
    }


    $(document).ajaxStop($.unblockUI);
    $('#divLeyenda').hide();
    
});

//*********************************************************************************************


$("#btnBuscar").click(function() {
    cargarListadoPrestamos ();    
});

//*********************************************************************************************  
function cargarListadoPrestamos () {
    console.log("cargarListadoPrestamos...");
    var zonaId = $("#prestamosFiltrosForm #filZona").val()==="" ? 0 : parseInt($("#prestamosFiltrosForm #filZona").val() ) ;
    var congregacionId = $("#prestamosFiltrosForm #filIglesia").val()==="" ? 0 : parseInt($("#prestamosFiltrosForm #filIglesia").val() ) ;
    var usuarioCreacion = parseInt($("#prestamosFiltrosForm #hidUsuarioId").val());

    var payload = {
        zonaId : zonaId,
        congregacionId : congregacionId,
        usuarioCreacion : usuarioCreacion
    }
    console.log("payload:");
    console.log(payload);
    const jsonPayload = JSON.stringify(payload);
    $.ajax({
            url: contextPath + 'prestamos/list',
            data:  jsonPayload,
            type: 'post',
            contentType: 'application/json',
            beforeSend: function(){          
                $.blockUI({ message: '<h1><img src="./img/loading.gif" />Cargando...</h1>' });
            },
            success: function (result) {
                console.log("results for prestamos table:");
                console.log(result);
                $('#divLeyenda').show();
                var table = $('#prestamosTable').DataTable({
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
                    data: result.data,
                    scrollX : true,
                    pageLength: 10,
                    bDestroy: true,
                    bFilter: false,
                    bLengthChange: false,
                    columns: [
                        { "title" : "N°",
                            "width" : "20px",
                            "data": "PrestamoId",
                            "orderable": false
                        },
                        { "title" : "CÓDIGO", "width" : "160px", "data": "Codigo", "orderable": false },
                        { "title" : "TIPO DE CLIENTE",
                            "width" : "120px",
                            "data": "TipoDeCliente",
                            "orderable": false,
                        },
                        { "title" : "ZONA", "width" : "90px", "data": "NombreZona", "orderable": false },
                        { "title" : "CONGREGACION", "width" : "130px", "data": "NombreCongregacion", "orderable": false },
                        { "title" : "RESPONSABLE", "width" : "190px", "data": "NombrePastorResponsable", "orderable": false },                    
                        { "title" : "MONTO PRESTADO S/", "width" : "180px", "data": "MontoPrestamoEnSoles", "orderable": false },
                        { "title" : "MOTIVO", "width" : "380px", "data": "Motivo", "orderable": false },
                        { "title" : "CUOTAS PAGADAS", "width" : "140px", "data": "CuotasPagadas", "orderable": false },
                        { "title" : "ESTADO", "width" : "110px", "data": "EstadoPrestamo", "orderable": false },
                        {
                            "title": "OPCIONES",
                            "class": '',
                            "width": "480px",
                            "orderable": false,
                            "data": null,
                            "render" : function (data, type, row) {
                                var estado = data.EstadoPrestamo;                        
                                if(estado=== CONST_DESC_ESTADO_PRESTAMO_NUEVO){
                                    
                                        return '<button class="btn btn-primary btn-xs"  onclick="editarPrestamo(\''+data.PrestamoId  +'\', \''+data.ParametroIdFondoPrestamoId +'\', \''+  data.EstadoPrestamo +'\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i>EDITAR</button>'
                                            + '&nbsp;' +
                                            '<button class="btn btn-success btn-xs"  onclick="cronogramaPrestamo(\''+data.PrestamoId +'\', \''+data.Codigo +'\', \''+data.ParametroIdTipoMonedaId +'\', \''+data.TipoDeCambio +'\', \''+data.PrecioDolares +'\', \''+data.PrecioSoles +'\', \''+data.ParametroIdFondoPrestamoId + '\', \''+data.CompraDeuda  +  '\', \''+ estado   + '\')"  data-bs-toggle="tooltip" title="Cronograma"><i class="fas fa-solid fa-clipboard-list"></i>CRONOGRAMA</button>'
                                            + '&nbsp;' +
                                            '<button class="btn btn-warning btn-xs" onclick="eliminarPrestamo(\''+ data.PrestamoId + '\')" data-bs-toggle="tooltip" title="Eliminar"><i class="fas fa-trash"></i>ELIMINAR</button>';

                                }else if(estado=== CONST_DESC_ESTADO_PRESTAMO_EN_PROCESO){
                                    return '<button class="btn btn-primary btn-xs"  onclick="editarPrestamo(\''+data.PrestamoId  +'\', \''+data.ParametroIdFondoPrestamoId +'\', \''+  data.EstadoPrestamo +'\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i>EDITAR</button>'
                                        + '&nbsp;' +
                                        '<button class="btn btn-success btn-xs"  onclick="cronogramaPrestamo(\''+data.PrestamoId +'\', \''+data.Codigo +'\', \''+data.ParametroIdTipoMonedaId +'\', \''+data.TipoDeCambio +'\', \''+data.PrecioDolares +'\', \''+data.PrecioSoles +'\', \''+data.ParametroIdFondoPrestamoId + '\', \''+data.CompraDeuda  +  '\', \''+ estado   + '\')"  data-bs-toggle="tooltip" title="Cronograma"><i class="fas fa-solid fa-clipboard-list"></i>CRONOGRAMA</button>'
                                        +  '&nbsp;' +
                                        '<button class="btn btn-primary btn-xs"  onclick="cuotasPrestamo(\''+data.PrestamoId +'\', \''+data.Codigo +'\', \''+data.ParametroIdTipoMonedaId +'\', \''+data.TipoDeCambio +'\', \''+data.PrecioDolares +'\', \''+data.PrecioSoles +'\', \''+data.ParametroIdFondoPrestamoId + '\', \''+data.CompraDeuda  +  '\', \''+ estado   + '\')"  data-bs-toggle="tooltip" title="Pago de Cuotas"><i class="fas fa-solid fa-money-bill"></i>PAGO DE CUOTAS</button>'
                                        +  '&nbsp;' +
                                        '<button class="btn btn-warning btn-xs" onclick="eliminarPrestamoEnProceso(\''+ data.PrestamoId + '\')" data-bs-toggle="tooltip" title="Eliminar"><i class="fas fa-trash"></i>ELIMINAR</button>';

                                }else if(estado=== CONST_DESC_ESTADO_PRESTAMO_FINALIZADO){

                                }
    
                            }
    
                        }                        
                    ],
                    'rowCallback': function (row, data, index)  {
                                if (data.EstadoPrestamo === 'NUEVO') {
                                    $('td', row).css('background-color', '#dff0d8');
                                }else if (data.estadoInforme === 'EN PROCESO') {
                                    $('td', row).css('background-color', '#fff6c9');
                                }else if (data.estadoInforme === 'FINALIZADO') {
                                    $('td', row).css('background-color', '#85c5ef');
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


function cargarZonas() {
    var filZona = $('#prestamosFiltrosForm #filZona');
    filZona.empty().append('<option value="">- SELECCIONAR -</option>');

    return new Promise((resolve) => {
        $.ajax({
            type: 'get',
            url: urlPrestamosMs + "/iglesias/get/lista/zonas",
            success: function(response) {
                response.forEach(function(item) {
                    filZona.append('<option value="' + item.ZonaId + '">' + item.ZONA + '</option>');
                });
                resolve();
            },
            error: function(err) {
                console.error('Error fetching data from zonas: ', err);
                resolve();
            }
        });
    });
}
//*********************************************************************************************
$("#prestamosFiltrosForm select[name='filZona']").on("change", function() {
    console.log("change filZona");
    var zonaId = $(this).val();
    var iglesiaSelect = $("#prestamosFiltrosForm #filIglesia");
    // Guardar la zona seleccionada
    sessionStorage.setItem('zonaFiltro', zonaId);
    iglesiaSelect.empty().append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: urlPrestamosMs + "/iglesias/get/lista/byzona/" + zonaId,
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="./img/busy.gif" /></h1>' });
        },
        success: function(response) {
            console.log(response);
            response.forEach(function(item) {
                iglesiaSelect.append('<option value="' + item.CongregacionId + '">' + item.Nombre + '</option>');
            });
            // Restaurar iglesia guardada si existe
            var iglesiaGuardada = sessionStorage.getItem('iglesiaFiltro');
            if (iglesiaGuardada) {
                iglesiaSelect.val(iglesiaGuardada);
            }
        },
        error: function(err) {
            console.error('Error fetching data from iglesias: ', err);
        }
    });
});
//*********************************************************************************************
$("#agregarPrestamo").click(function() {
    window.location.href = contextPath + 'prestamo/nuevo';
});

function editarPrestamo(PrestamoId, ParametroIdFondoPrestamoId, estadoPrestamo) {
    console.log("editarPrestamo   ====>:" + PrestamoId);
    sessionStorage.setItem("ParametroIdFondoPrestamoId", ParametroIdFondoPrestamoId);
    sessionStorage.setItem("EstadoPrestamo", estadoPrestamo);
    window.location.href = contextPath + 'prestamo/edit/' + PrestamoId;
}



function cronogramaPrestamo(PrestamoId, Codigo, TipoMonedaId, TipoDeCambio, PrecioDolares, PrecioSoles, ParametroIdFondoPrestamoId, CompraDeuda, EstadoPrestamo) {
    console.log("cronogramaPrestamo:" + PrestamoId + " - Codigo: " + Codigo);
    //ponemos en session del cliente
    sessionStorage.setItem("TipoMonedaId", TipoMonedaId);
    sessionStorage.setItem("TipoDeCambio", TipoDeCambio);
    sessionStorage.setItem("PrecioDolares", PrecioDolares);
    sessionStorage.setItem("PrecioSoles", PrecioSoles);
    sessionStorage.setItem("ParametroIdFondoPrestamoId", ParametroIdFondoPrestamoId);
    sessionStorage.setItem("CompraDeuda", CompraDeuda);
    sessionStorage.setItem("EstadoPrestamo", EstadoPrestamo);
    sessionStorage.setItem("IdPrestamo", PrestamoId);
    window.location.href = contextPath + 'prestamo/cronograma/' + PrestamoId + '?codigo=' + Codigo;
}


function cuotasPrestamo(PrestamoId, Codigo, TipoMonedaId, TipoDeCambio, PrecioDolares, PrecioSoles, ParametroIdFondoPrestamoId, CompraDeuda, EstadoPrestamo) {

    console.log("pago de cuaotas prestamo:" + PrestamoId + " - Codigo: " + Codigo);
    //ponemos en session del cliente
    sessionStorage.setItem("TipoMonedaId", TipoMonedaId);
    sessionStorage.setItem("TipoDeCambio", TipoDeCambio);
    sessionStorage.setItem("PrecioDolares", PrecioDolares);
    sessionStorage.setItem("PrecioSoles", PrecioSoles);
    sessionStorage.setItem("ParametroIdFondoPrestamoId", ParametroIdFondoPrestamoId);
    sessionStorage.setItem("CompraDeuda", CompraDeuda);
    sessionStorage.setItem("EstadoPrestamo", EstadoPrestamo);
    sessionStorage.setItem("IdPrestamo", PrestamoId);
    window.location.href = contextPath + 'prestamo/pagocuotas/' + PrestamoId + '?codigo=' + Codigo;
}


function eliminarPrestamo(PrestamoId) {
    console.log("eliminar Prestamo:" + PrestamoId);
    var payload =  {
        "UsuarioEliminacion" : parseInt($("#prestamosFiltrosForm #hidUsuarioId").val())
    }
    console.log("payload eliminar:");
    console.log(payload);

    console.log("obteniendo cronograma activo de prestamo con id: " + PrestamoId);
    $.ajax({
        url: urlPrestamosMs + '/prestamo-cronograma/listAll/by-prestamo/' + PrestamoId,
        type: 'get',
        contentType: 'application/json',
        beforeSend: function() {
            $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Cargando...</h1>' });
        },
        success: function(response) {
            console.log("response cronograma activo = " + JSON.stringify(response));
            if(response.length > 0) {
                tieneCronogramaActivo = true;
            } else {
                tieneCronogramaActivo = false;
            }
            console.log("tieneCronogramaActivo=" + tieneCronogramaActivo);
            if(tieneCronogramaActivo) {
                swal({
                    title: "Error",
                    text: 'No se puede elininar el Préstamo porque ya tiene un Cronograma registrado. Favor de verificar.',
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
            }else {
                swal({
                    title: "ELIMINAR",
                    text: '¿Est\u00E1 seguro de eliminar el Préstamo?',
                    type: "question",
                    showCancelButton: true,
                    confirmButtonColor: "#dd6b55",
                    confirmButtonText: "SI",
                    cancelButtonText: "NO"
                }).then(
                    function (isConfirm) {
                        if (isConfirm) {
                            console.log("procediendo a eliminar............");
                            $.ajax({
                                type : 'post',
                                url: contextPath + 'prestamos/eliminar/' + PrestamoId,
                                data: JSON.stringify(payload),
                                contentType: "application/json",
                                success : function(response) {
                                    swal({
                                        title : "&Eacute;xito",
                                        text: 'Préstamo eliminado',
                                        type : "success",
                                        timer : 3000,
                                        confirmButtonText : "Aceptar"
                                    }).catch(swal.noop);
                                    $("#prestamosFiltrosForm #btnBuscar").click();
                                },
                                error: function (error) {
                                    swal({
                                        title : "Error",
                                        text: 'Error al eliminar Préstamo. Intente en unos minutos.',
                                        type : "error",
                                        confirmButtonText : "Aceptar"
                                    }).catch(swal.noop);
                                    console.log("error al eliminar..");
                                    console.log(error);
                                }
                            });
                        }
                    }
                ).catch(swal.noop);
            }
        },
        error: function(jqXHR, textStatus, errorThrown) {
            console.log("Error al obtener cronograma de prestamo: "  + errorThrown);
            swal({
                title: "Error",
                text: 'Error al obtener cronograma del Préstamo. Intente en unos minutos.',
                type: "error",
                confirmButtonText: "Aceptar"
            }).catch(swal.noop);
        },
        complete: function() {
            $.unblockUI();
        }
    });

}



//***************************************************************************************
function eliminarPrestamoEnProceso(PrestamoId) {
    swal({
        title: "Advertencia",
        text: "No se puede eliminar el Préstamo porque ya tiene cuotas pagadas.",
        type: "warning",
        confirmButtonText: "Aceptar"
    }).catch(swal.noop);
}

$("#prestamosFiltrosForm select[name='filIglesia']").on("change", function() {
    var iglesiaId = $(this).val();
    sessionStorage.setItem('iglesiaFiltro', iglesiaId);
});

//****************************************PRESTAMOS CLIENTE **********************************************//
function cargarListadoPrestamosCliente () {
    console.log("cargarListadoPrestamosCliente...");
    var usuarioCreacion = parseInt($("#prestamosFiltrosForm #hidUsuarioId").val());

    var payload = {
        usuarioCreacion : usuarioCreacion
    }
    console.log("payload:");
    console.log(payload);
    const jsonPayload = JSON.stringify(payload);
    $.ajax({
        url: contextPath + 'prestamos/cliente/list',
        data:  jsonPayload,
        type: 'post',
        contentType: 'application/json',
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="./img/loading.gif" />Cargando...</h1>' });
        },
        success: function (result) {
            console.log("results for prestamos cliente table:");
            console.log(result);
            $('#divLeyenda').show();
            var table = $('#prestamosTable').DataTable({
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
                data: result.data,
                scrollX : true,
                pageLength: 10,
                bDestroy: true,
                bFilter: false,
                bLengthChange: false,
                columns: [
                    { "title" : "N°",
                        "width" : "20px",
                        "data": "NombreZona",
                        "orderable": false
                    },
                    { "title" : "CÓDIGO", "width" : "160px", "data": "Codigo", "orderable": false },
                    { "title" : "ZONA", "width" : "90px", "data": "NombreZona", "orderable": false },
                    { "title" : "CONGREGACION", "width" : "130px", "data": "NombreCongregacion", "orderable": false },
                    { "title" : "RESPONSABLE", "width" : "190px", "data": "NombrePastorResponsable", "orderable": false },
                    { "title" : "MONTO PRESTADO S/", "width" : "180px", "data": "MontoPrestamoEnSoles", "orderable": false },
                    { "title" : "MOTIVO", "width" : "380px", "data": "Motivo", "orderable": false },
                    { "title" : "CUOTAS PAGADAS", "width" : "140px", "data": "CuotasPagadas", "orderable": false },
                    { "title" : "ESTADO", "width" : "110px", "data": "EstadoPrestamo", "orderable": false },
                    {
                        "title": "OPCIONES",
                        "class": '',
                        "width": "480px",
                        "orderable": false,
                        "data": null,
                        "render" : function (data, type, row) {
                            var estado = data.EstadoPrestamo;
                            if(estado=== CONST_DESC_ESTADO_PRESTAMO_NUEVO){

                                return '<button class="btn btn-primary btn-xs"  onclick="editarPrestamo(\''+data.PrestamoId  +'\', \''+data.ParametroIdFondoPrestamoId +'\', \''+  data.EstadoPrestamo +'\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i>EDITAR</button>'
                                    + '&nbsp;' +
                                    '<button class="btn btn-success btn-xs"  onclick="cronogramaPrestamo(\''+data.PrestamoId +'\', \''+data.Codigo +'\', \''+data.ParametroIdTipoMonedaId +'\', \''+data.TipoDeCambio +'\', \''+data.PrecioDolares +'\', \''+data.PrecioSoles +'\', \''+data.ParametroIdFondoPrestamoId + '\', \''+data.CompraDeuda  +  '\', \''+ estado   + '\')"  data-bs-toggle="tooltip" title="Cronograma"><i class="fas fa-solid fa-clipboard-list"></i>CRONOGRAMA</button>'
                                    + '&nbsp;' +
                                    '<button class="btn btn-primary btn-xs"  onclick="cuotasPrestamo(\''+data.PrestamoId +'\', \''+data.Codigo +'\', \''+data.ParametroIdTipoMonedaId +'\', \''+data.TipoDeCambio +'\', \''+data.PrecioDolares +'\', \''+data.PrecioSoles +'\', \''+data.ParametroIdFondoPrestamoId + '\', \''+data.CompraDeuda  +  '\', \''+ estado   + '\')"  data-bs-toggle="tooltip" title="Pago de Cuotas"><i class="fas fa-solid fa-money-bill"></i>PAGO DE CUOTAS</button>';

                            }else if(estado=== CONST_DESC_ESTADO_PRESTAMO_EN_PROCESO){
                                return '<button class="btn btn-primary btn-xs"  onclick="editarPrestamo(\''+data.PrestamoId  +'\', \''+data.ParametroIdFondoPrestamoId +'\', \''+  data.EstadoPrestamo +'\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i>EDITAR</button>'
                                    + '&nbsp;' +
                                    '<button class="btn btn-success btn-xs"  onclick="cronogramaPrestamo(\''+data.PrestamoId +'\', \''+data.Codigo +'\', \''+data.ParametroIdTipoMonedaId +'\', \''+data.TipoDeCambio +'\', \''+data.PrecioDolares +'\', \''+data.PrecioSoles +'\', \''+data.ParametroIdFondoPrestamoId + '\', \''+data.CompraDeuda  +  '\', \''+ estado   + '\')"  data-bs-toggle="tooltip" title="Cronograma"><i class="fas fa-solid fa-clipboard-list"></i>CRONOGRAMA</button>'
                                    +  '&nbsp;' +
                                    '<button class="btn btn-primary btn-xs"  onclick="cuotasPrestamo(\''+data.PrestamoId +'\', \''+data.Codigo +'\', \''+data.ParametroIdTipoMonedaId +'\', \''+data.TipoDeCambio +'\', \''+data.PrecioDolares +'\', \''+data.PrecioSoles +'\', \''+data.ParametroIdFondoPrestamoId + '\', \''+data.CompraDeuda  +  '\', \''+ estado   + '\')"  data-bs-toggle="tooltip" title="Pago de Cuotas"><i class="fas fa-solid fa-money-bill"></i>PAGO DE CUOTAS</button>';

                            }else if(estado=== CONST_DESC_ESTADO_PRESTAMO_FINALIZADO){
                                return '<button class="btn btn-primary btn-xs"  onclick="editarPrestamo(\''+data.PrestamoId  +'\', \''+data.ParametroIdFondoPrestamoId +'\', \''+  data.EstadoPrestamo +'\')" data-bs-toggle="tooltip" title="Ver"><i class="fas fa-eye"></i>VER</button>';

                            }

                        }

                    }
                ],
                'rowCallback': function (row, data, index)  {
                    if (data.EstadoPrestamo === 'NUEVO') {
                        $('td', row).css('background-color', '#dff0d8');
                    }else if (data.estadoInforme === 'EN PROCESO') {
                        $('td', row).css('background-color', '#fff6c9');
                    }else if (data.estadoInforme === 'FINALIZADO') {
                        $('td', row).css('background-color', '#85c5ef');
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