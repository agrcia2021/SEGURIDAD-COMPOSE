var urlApiParametros;
var urlApiPrestamos;
var idPrestamo;
var parametroIdFondoPrestamo;
var estadoPrestamo;
var montoTotalCuotasPagadas;
var tieneCronogramaActivo;
var montoSolesPrestamoOriginal;
var montoDolaresPrestamoOriginal;
var tipoCambioPrestamoOriginal;
var idParametroTipoUsuario;

$(document).ready(function() {
    console.log("prestamo edit ready....");
    $('[data-toggle="tooltip"]').tooltip();
    $(document).ajaxStop($.unblockUI);      

    urlApiParametros =  $('#prestamoForm #hidUrlPrestamos').val();
    urlApiPrestamos =  $('#prestamoForm #hidUrlPrestamos').val();
    idPrestamo = $('#prestamoForm #hidPrestamoId').val();
    parametroIdFondoPrestamo = sessionStorage.getItem("ParametroIdFondoPrestamoId");
    estadoPrestamo = sessionStorage.getItem("EstadoPrestamo");
    idParametroTipoUsuario = sessionStorage.getItem("SessionIdParametroTipoUsuario");
    console.log("prestamo id = " + idPrestamo);

    $('#prestamoForm #divMontoSoles').hide();
    $('#prestamoForm #divTipoCambio').hide();
    $('#prestamoForm #divBanco').hide();

    $('#prestamoForm #divAddRepresentante').hide();
    $('#prestamoForm #divRepresentantesTable').hide();

    //OBTENIENDO DATOS DEL PRESTAMO
    getDataPrestamo(idPrestamo);
    $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Cargando...</h1>' });

    if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_ADMINISTRATIVO){

        if( estadoPrestamo === CONST_DESC_ESTADO_PRESTAMO_NUEVO) {
            console.log("edit prestamo nuevo");
            //tieneCronogramaActivo
            console.log("obteniendo cronograma activo de prestamo con id: " + idPrestamo);
            $.ajax({
                url: urlApiPrestamos + '/prestamo-cronograma/listAll/by-prestamo/' + idPrestamo,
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
                        const cronograma = response[0];
                        montoSolesPrestamoOriginal = cronograma.MontoSoles;
                        console.log("montoSolesPrestamoOriginal=" + montoSolesPrestamoOriginal);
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


        }else if( estadoPrestamo === CONST_DESC_ESTADO_PRESTAMO_EN_PROCESO) {
            console.log("edit prestamo en proceso");
            //deshabilita todos los campos y botones del formulario
            $('#prestamoForm input, #prestamoForm select, #prestamoForm textarea').prop('disabled', true);
            //$('#prestamoForm button').prop('disabled', true);
            $('#btnAgregarRepresentante').prop('disabled', true);
            $('#btnAgregarAdjunto').prop('disabled', true);
            $('#btnCancelar').prop('disabled', false);
            //habilitar campos nomnbre y apellidos y telefono contacto, correo y telefono del solicitante
            $('#prestamoForm #correo').prop('disabled', false);
            $('#prestamoForm #telefono').prop('disabled', false);
            $('#prestamoForm #nombresApellidosContacto').prop('disabled', false);
            $('#prestamoForm #telefonoContacto').prop('disabled', false);

            if(parametroIdFondoPrestamo == CONST_ID_PAR_FONDO_PRESTAMO_BANCARIO) {
                $('#prestamoForm #divCompraDeuda').show();
                $('#btnGuardar').prop('disabled', false);
                //habilitar el checkbox compra de deuda
                $('#prestamoForm #chkCompraDeuda').prop('disabled', false);
            }else if(parametroIdFondoPrestamo == CONST_ID_PAR_FONDO_PRESTAMO_FN ){
                $('#prestamoForm #divCompraDeuda').hide();
                $('#btnGuardar').prop('disabled', true);
                $('#prestamoForm #chkCompraDeuda').prop('disabled', true);

            }

            //obtiene monto total de cuptas pagadas
            montoTotalCuotasPagadas = obtenerMontoToTalCuotasPagadas(idPrestamo);
            console.log("montoTotalCuotasPagadas=" + montoTotalCuotasPagadas);
            cargarRepresentantes();
            //ocultar modales
            $('#prestamoRepresentanteModal').modal('hide');
            $('#prestamoAdjuntoModal').modal('hide');

            //mostrar mensaje no se puede editar el prestamo
            swal({
                title: "Advertencia",
                text: "No se puede editar todos los datos del Préstamo porque ya tiene cuotas pagadas.",
                type: "warning",
                confirmButtonText: "Aceptar"
            }).catch(swal.noop);

        }

    }else if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_CLIENTE){
        $('#prestamoForm input, #prestamoForm select, #prestamoForm textarea').prop('disabled', true);
        //$('#prestamoForm button').prop('disabled', true);
        $('#btnAgregarRepresentante').prop('disabled', true);
        $('#btnAgregarAdjunto').prop('disabled', true);
        $('#btnCancelar').prop('disabled', false);
    }

    $.unblockUI();
});

//******************************************************************************** */

function getDataPrestamo(idPrestamo) {
    var dataPrestamo = {};
    $.ajax({
        type: 'get',
        url: urlApiPrestamos + '/prestamos/get/id/' + idPrestamo,
        success: function(response) {
            dataPrestamo = response;
            console.log("Prestamo data = " + JSON.stringify(dataPrestamo));

            cargarSelects(dataPrestamo);
            cargarBancos(dataPrestamo);
            cargarDatosPrestamo(dataPrestamo);

            cargarDocAdjuntos();
            prestamoFormSettings(idPrestamo);
        },
        error: function(jqXHR, textStatus, errorThrown) {
            console.log("Error al obtener datos del prestamo: " + textStatus + ", " + errorThrown);                          
            swal({
                title: "Error",
                text: 'Error al obtener datos del Préstamo. Intente en unos minutos.',
                type: "error",
                confirmButtonText: "Aceptar"
            }).catch(swal.noop);
        }
    });
    return dataPrestamo;
}

FechatoFormatDateYYYYMMDD = function(dateFormat) {
    if ($.trim(dateFormat).length > 0) {
        var date = new Date(dateFormat);
        var day = padString(date.getDate());
        var month = padString((date.getMonth() + 1));
        var year = padString(date.getFullYear());
        return year + "-" + month + "-" + day;
    } else {
        return "";
    }
}

function cargarDatosPrestamo(dataPrestamo) {
    console.log("cargarDatosPrestamo====>");

    $('#prestamoForm #fechaDesembolsoDesc').val(FechatoFormatDateYYYYMMDD(dataPrestamo.FechaDesembolso));
    $('#prestamoForm #codigoPrestamo').val(dataPrestamo.Codigo);
    $('#prestamoForm #motivo').val(dataPrestamo.Motivo);
    $('#prestamoForm #correo').val(dataPrestamo.SolicitanteCorreo);
    $('#prestamoForm #telefono').val(dataPrestamo.SolicitanteCelular);
    $('#prestamoForm #nombresApellidosContacto').val(dataPrestamo.PersonaContactoNombres);
    $('#prestamoForm #telefonoContacto').val(dataPrestamo.PersonaContactoCelular);

    $('#prestamoForm #divMontoSoles').show();
    if(dataPrestamo.ParametroIdTipoMonedaId == CONST_ID_PAR_TIPO_MONEDA_DOLARES ) {
        $('#prestamoForm #divTipoCambio').show();
        $('#prestamoForm #montoDolares').val(dataPrestamo.PrecioDolares);
        $('#prestamoForm #tipoCambio').val(dataPrestamo.TipoDeCambio);
        montoDolaresPrestamoOriginal = dataPrestamo.PrecioDolares;
        console.log("montoDolaresPrestamoOriginal=" + montoDolaresPrestamoOriginal);
        tipoCambioPrestamoOriginal = dataPrestamo.TipoDeCambio;
        console.log("tipoCambioPrestamoOriginal=" + tipoCambioPrestamoOriginal);
        $("#prestamoForm #montoSoles").prop('disabled', true);
    }
    $('#prestamoForm #montoSoles').val(dataPrestamo.Precio);

    if(dataPrestamo.ParametroIdFondoPrestamoId == CONST_ID_PAR_FONDO_PRESTAMO_BANCARIO) {
        $('#prestamoForm #divBanco').show();
        $('#prestamoForm #divCompraDeuda').show();
        //$('#prestamoForm #banco').val(dataPrestamo.BancoId);
    }else {
        $('#prestamoForm #divCompraDeuda').hide();
        $('#prestamoForm #divBanco').hide();
    }

    if(dataPrestamo.ParametroIdTipoPrestamoId == CONST_ID_PAR_TIPO_PREST_CONGREGACION ) {
        console.log("cargando representantes")
        $('#prestamoForm #divAddRepresentante').show();
        $('#prestamoForm #divRepresentantesTable').show();
        cargarRepresentantes();
    }


    cargarZonas(dataPrestamo);

    $('#prestamoForm #tipoCambio').val(dataPrestamo.TipoDeCambio);
    $('#prestamoForm #parametroIdTipoMoneda').val(dataPrestamo.ParametroIdTipoMonedaId);
    $('#prestamoForm #montoDolares').val(dataPrestamo.PrecioDolares);
    $('#prestamoForm #solicitantePrestamo').val(dataPrestamo.SolicitantePastorId);

    var chCompraDeuda = document.getElementById('chkCompraDeuda');
    if(dataPrestamo.CompraDeuda == true) {
        console.log("CompraDeuda=true");
        chCompraDeuda.bootstrapToggle('on');
        $('#prestamoForm #divDatosCompraDeuda').show();
    }else {
        console.log("CompraDeuda=false");
        chCompraDeuda.bootstrapToggle('off');
        $('#prestamoForm #divDatosCompraDeuda').hide();
    }


}

function cargarSelects(dataPrestamo) {
    var $fondoPrestamo = $('#prestamoForm #fondoPrestamo'); // Select element for Codigo 001
    var $tipoPrestamo = $('#prestamoForm #tipoPrestamo'); // Select element for Codigo 002
    var $parametroIdTipoMoneda = $('#prestamoForm #parametroIdTipoMoneda');
    var $parametroIdTipoMonedaCD = $('#prestamoForm #parametroIdTipoMonedaCD');// Select element for Codigo 004

    // Clear the previous options in each select
    $fondoPrestamo.empty().append('<option value="">- SELECCIONAR -</option>');
    $tipoPrestamo.empty().append('<option value="">- SELECCIONAR -</option>');
    $parametroIdTipoMoneda.empty().append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: urlApiParametros + "/parametros/list/get/between?codigoini=001&codigofin=004",        
        success: function(response) {
            response.forEach(function(item) {
                // Check the Codigo field and append the option to the respective select
                if (item.Codigo === '001') {
                    if(item.ParametroId ==  dataPrestamo.ParametroIdFondoPrestamoId ){
                      $fondoPrestamo.append('<option selected value="' + item.ParametroId + '">' + item.Descripcion + '</option>');
                    }else {
                        $fondoPrestamo.append('<option value="' + item.ParametroId + '">' + item.Descripcion + '</option>');
                    }                    
                } else if (item.Codigo === '002') {
                   if(item.ParametroId ==  dataPrestamo.ParametroIdTipoPrestamoId ){
                      $tipoPrestamo.append('<option selected value="' + item.ParametroId + '">' + item.Descripcion + '</option>');
                   } else {
                        $tipoPrestamo.append('<option value="' + item.ParametroId + '">' + item.Descripcion + '</option>');
                   }                    
                } else if (item.Codigo === '004') {
                   if(item.ParametroId ==  dataPrestamo.ParametroIdTipoMonedaId ){
                      $parametroIdTipoMoneda.append('<option selected value="' + item.ParametroId + '">' + item.Descripcion + '</option>');
                      $parametroIdTipoMonedaCD.append('<option selected value="' + item.ParametroId + '">' + item.Descripcion + '</option>');
                   } else {
                      $parametroIdTipoMoneda.append('<option value="' + item.ParametroId + '">' + item.Descripcion + '</option>');
                   }




                }
            });
        },
        error: function(err) {
            console.error('Error fetching data: ', err);
        }
    });
}

function cargarBancos(dataPrestamo) {
      var $bancos = $('#prestamoForm #banco');      
      $bancos.empty().append('<option value="">- SELECCIONAR -</option>');

    var $bancosCompraDeuda = $('#prestamoForm #bancoCD');
    $bancosCompraDeuda.empty().append('<option value="">- SELECCIONAR -</option>');

      $.ajax({
        type: 'get',        
        url: urlApiParametros + "/bancos/list/get/active",        
        success: function(response) {
            response.forEach(function(item) {
                  if(item.BancoId ==  dataPrestamo.BancoId ){
                      $bancos.append('<option selected value="' + item.BancoId + '">' + item.Nombre + '</option>');
                  } else {
                      $bancos.append('<option value="' + item.BancoId + '">' + item.Nombre + '</option>');
                  }

                if(item.BancoId ==  dataPrestamo.BancoCompraDeuda ){
                    $bancosCompraDeuda.append('<option selected value="' + item.BancoId + '">' + item.Nombre + '</option>');
                } else {
                    $bancosCompraDeuda.append('<option value="' + item.BancoId + '">' + item.Nombre + '</option>');
                }
            });
        },
        error: function(err) {
            console.error('Error fetching data: ', err);
        }
      });
}

function cargarZonas(dataPrestamo) {
    console.log("cargarZonas ZonaId= dataPrestamo.ZonaId"+  dataPrestamo.ZonaId);
    var $zonaSelect = $('#prestamoForm #zona');
    $zonaSelect.empty().append('<option value="">- SELECCIONAR -</option>');
    var url = urlApiPrestamos  + "/iglesias/get/lista/zonas";
    console.log("urlZonas=" + url);
    $.ajax({
        type: 'get',
        url: url,
        success: function(response) {
            console.log("response zonas=");
            console.log(response);
            // Populate the select with options
            response.forEach(function(zona) {
                if (zona.ZonaId == dataPrestamo.ZonaId) {
                    $zonaSelect.append('<option selected value="' + zona.ZonaId + '">' + zona.ZONA + '</option>');
                } else {
                    $zonaSelect.append('<option value="' + zona.ZonaId + '">' + zona.ZONA + '</option>');
                }
            });
            //carga datos de congregacion
            cargarDataCongregacion(dataPrestamo);
            cargarDataSolicitantePrestamo(dataPrestamo);

        },
        error: function(err) {
            console.error('Error al cargar zonas:', err);
        }
    });
}

function cargarDataCongregacion(dataPrestamo){
  console.log("cargarDataCongregacion ZonaId= dataPrestamo.ZonaId"+  dataPrestamo.ZonaId);
  var filZona = dataPrestamo.ZonaId;
  var $filIglesia = $('#prestamoForm #congregacion');
  $filIglesia.empty();
  $filIglesia.append('<option value="">- SELECCIONAR -</option>');
  var url = urlApiPrestamos + "/iglesias/get/lista/byzona/" + filZona;
  //console.log("url=" + url);
  $.ajax({
      type: 'get',
      url: url,      
      success: function(response) {
          //console.log("response  filZona=====");
          //console.log(response);
          response.forEach(function(ig, i) {
            if(ig.CongregacionId ==  dataPrestamo.CongregacionId ){
              $filIglesia.append('<option selected value="' + ig.CongregacionId + '">' + ig.Nombre + '</option>');
            } else {
              $filIglesia.append('<option value="' + ig.CongregacionId + '">' + ig.Nombre + '</option>');
            }             
          });
      }
  });

}

function cargarDataSolicitantePrestamo(dataPrestamo) {
   console.log("cargarDataSolicitantePrestamo......");
  //var $filIglesia = dataPrestamo.CongregacionId;
  var solicitantePrestamo = dataPrestamo.SolicitantePastorId;
  var $filSolicitante = $('#prestamoForm #solicitantePrestamo');
    
  var url = urlApiPrestamos + '/iglesias/get/pastor-solicitante/'+ solicitantePrestamo;
  console.log("url=" + url);
    $.ajax({
        type: 'get',
        url: url,      
        success: function(response) {
            console.log("response data persona=====");
            console.log(response);
            $('#prestamoForm #hidSolicitantePrestamoId').val(response.PersonaId);
            var nombreSolicitante = response.Nombres + " " + response.Apellidos;
            $filSolicitante.val(nombreSolicitante);
        }
    });

}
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
    var chCompraDeuda = document.getElementById('chkCompraDeuda');
     //pendiente validar si tiene cronograma existente en proceso con cuotas pagadas
    //validar tambien modificacion de monto de prestamos cuando ya existe cronograma registrado
    if (this.checked) {
      console.log("change chkCompraDeuda checked");
      if(estadoPrestamo === CONST_DESC_ESTADO_PRESTAMO_NUEVO){
         //se muestra mensaje informativo
          swal({
              title: "Error",
              text: 'El préstamo no registra Cuotas pagadas. Intente luego.',
              type: "error",
              confirmButtonText: "Aceptar"
          }).catch(swal.noop);
          // Desmarcar el checkbox

          // Si usas bootstrapToggle, también actualiza el estado visual
          chCompraDeuda.bootstrapToggle('off');
          chCompraDeuda.click();

      }else if(estadoPrestamo === CONST_DESC_ESTADO_PRESTAMO_EN_PROCESO){
          $('#divDatosCompraDeuda').show();
          $('#prestamoCronogramaForm').bootstrapValidator('enableFieldValidators', 'bancoCD', true);
          $('#prestamoCronogramaForm').bootstrapValidator('enableFieldValidators', 'tipoCambioCD', true);
      }

      
    } else {
      console.log("change chkCompraDeuda unchecked");
      $('#divDatosCompraDeuda').hide();

      $('#prestamoCronogramaForm').bootstrapValidator('enableFieldValidators', 'bancoCD', false);
      $('#prestamoCronogramaForm').bootstrapValidator('enableFieldValidators', 'tipoCambioCD', false);

      $('#divDatosCompraDeuda input').each(function() {
        $(this).val('');
      });
      $('#prestamoCronogramaForm #bancoCD').val('');

    }
    
});

$(document).on('change', '#prestamoForm #zona', function() {
  var filZona = $(this).val();

  var $filIglesia = $('#prestamoForm #congregacion');
  $filIglesia.empty();
  $filIglesia.append('<option value="">- SELECCIONAR -</option>');
  var url = urlApiPrestamos + "/iglesias/get/lista/byzona/" + filZona;
  console.log("url change zona=" + url);
  $.ajax({
      type: 'get',
      url: url,
      beforeSend: function(){
          console.log("beforeSend");
          $.blockUI({ message: '<h1><img src="../../img/busy.gif" />Cargando...</h1>' });
      },
      success: function(response) {
          console.log("response change filZona=====");
          console.log(response);
          response.forEach(function(ig, i) {
              $filIglesia.append('<option value="'+ig.CongregacionId+'">'+ig.Nombre+'</option>');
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
            $.blockUI({ message: '<h1><img src="../../img/busy.gif" />Cargando...</h1>' });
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


$(document).on('change', '#prestamoForm #montoDolares', function() {

  if(tieneCronogramaActivo){
      swal({
          title: "Error",
          text: "No se puede modificar el Monto del Pr\u00e9stamo porque ya tiene un Cronograma registrado.",
          type: "error",
          confirmButtonText: "Aceptar"
      }).catch(swal.noop);
      $(this).val(montoDolaresPrestamoOriginal);
  }else {
      calcularMontoSoles();
  }

});

$(document).on('change', '#prestamoForm #tipoCambio', function() {
    if(tieneCronogramaActivo){
        swal({
            title: "Error",
            text: "No se puede modificar el Monto del Pr\u00e9stamo porque ya tiene un Cronograma registrado.",
            type: "error",
            confirmButtonText: "Aceptar"
        }).catch(swal.noop);
        $(this).val(tipoCambioPrestamoOriginal);
    }else {
        calcularMontoSoles();
    }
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

/**********************************************************************************/

$("#regresarBtn").click(function() {
    window.location.href = contextPath + 'prestamos';
});


$("#btnCancelar").click(function() {
  window.location.href = contextPath + 'prestamos';
});

/************************************************************************************/
function prestamoFormSettings(idPrestamo) {
    console.log("prestamoFormSettings : idPrestamo=" + idPrestamo);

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
        
        //var UsuarioPrestamoId = sessionStorage.getItem("UsuarioPrestamoId");
        console.log($('#prestamoForm #fechaDesembolsoDesc').val());

        //var fecha = parseStringToDate($('#prestamoForm #fechaDesembolsoDesc').val());
        //console.log("fecha=" + fecha);
                var BancoId;
        var tipoCambio;
        var montoDolares;

        if($('#prestamoForm #banco').val()===""){
            BancoId = 0;
        }else{
            BancoId = parseInt($('#prestamoForm #banco').val());
        }

        if($('#prestamoForm #tipoCambio').val()===""){
            tipoCambio = 0;
        }else{
            tipoCambio = parseFloat($('#prestamoForm #tipoCambio').val());
        }

        if($('#prestamoForm #montoDolares').val()===""){
            montoDolares = 0;
        }else{
            montoDolares = parseFloat($('#prestamoForm #montoDolares').val());
        }

        //payload para el update
        var payload = {
            "PrestamoId": idPrestamo,
            "UsuarioPrestamoId": null,
            "BancoId": BancoId,
            "FechaDesembolso": $('#prestamoForm #fechaDesembolsoDesc').val(),
            "ParametroIdFondoPrestamoId": parseInt($('#prestamoForm #fondoPrestamo').val()),
            "ParametroIdTipoPrestamoId": parseInt($('#prestamoForm #tipoPrestamo').val()),
            "ParametroIdTipoMonedaId": parseInt($('#prestamoForm #parametroIdTipoMoneda').val()),
            "TipoDeCambio": tipoCambio,
            "Precio": parseFloat( $('#prestamoForm #montoSoles').val() ),
            "PrecioDolares": montoDolares ,
            "Motivo": $('#prestamoForm #motivo').val(),
            "ZonaId": parseInt($('#prestamoForm #zona').val()),
            "CongregacionId": parseInt($('#prestamoForm #congregacion').val()),
            "SolicitantePastorId": parseInt($('#prestamoForm #hidSolicitantePrestamoId').val()),
            "SolicitanteCorreo": $('#prestamoForm #correo').val(),
            "SolicitanteCelular": $('#prestamoForm #telefono').val(),
            "PersonaContactoNombres": $('#prestamoForm #nombresApellidosContacto').val(),
            "PersonaContactoCelular": $('#prestamoForm #telefonoContacto').val(),
            "CompraDeuda": $('#prestamoForm #chkCompraDeuda').is(':checked') ? true : false,
            "ComprarDeuda": $('#prestamoForm #chkCompraDeuda').is(':checked') ? "1" : "0",
            "BancoCompraDeuda" : null,
            "TipoDeCambioCompraDeuda": null,
            "MontoCompraDeuda": null,
            "MontoDolaresCompraDeuda": null,
            "UsuarioModificacion": parseInt($('#prestamoForm #hidUsuarioId').val())
        }
        if( estadoPrestamo === CONST_DESC_ESTADO_PRESTAMO_NUEVO){
              console.log("update de prestamo en estado nuevo");
        }else if( estadoPrestamo === CONST_DESC_ESTADO_PRESTAMO_EN_PROCESO){
            if(parametroIdFondoPrestamo == CONST_ID_PAR_FONDO_PRESTAMO_BANCARIO) {
                var chkCompraDeuda = $('#prestamoForm #compraDeuda').is(':checked') ? 1 : 0;
                if(chkCompraDeuda==1){
                    payload.BancoCompraDeuda = $('#prestamoForm #bancoCD').val();
                    if(parametroIdTipoMoneda == CONST_ID_PAR_TIPO_MONEDA_SOLES) {
                        payload.MontoCompraDeuda = parseFloat( $('#prestamoForm #montoSolesCD').val() );
                    }else if(parametroIdTipoMoneda == CONST_ID_PAR_TIPO_MONEDA_DOLARES) {
                        payload.TipoDeCambioCompraDeuda = parseInt($('#prestamoForm #tipoCambioCD').val());
                        payload.MontoCompraDeuda = parseFloat( $('#prestamoForm #montoDolaresCD').val() );
                    }
                }
            }
        }

        console.log("payload: update ....");
        console.log(payload);
        var url = urlApiPrestamos + "/prestamos/update/" + idPrestamo;
        console.log("url: " + url);
        $.ajax({
            type: 'post',
            url: url,
            data: payload,
            beforeSend: function () {
                $.blockUI({message: '<h1><img src="../../img/busy.gif"/>Grabando...</h1>'});
            },
            success: function (response) {
                    swal({
                        title: "&Eacute;xito",
                        text: "DATOS REGISTRADOS EXITOSAMENTE",
                        type: "success",
                        timer: 3000,
                        confirmButtonText: "Aceptar"
                    }).catch(swal.noop);

                    //timeout
                    setTimeout(function() {
                        window.location.href = contextPath + 'prestamos';
                    }, 3000);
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
    });

}

$("#regresarBtn").click(function() {
    window.location.href = contextPath + 'prestamos';
});


$("#btnCancelar").click(function() {
    window.location.href = contextPath + 'prestamos';
});

//****************************************************************************************************************

function obtenerMontoToTalCuotasPagadas(idPrestamo) {
    console.log("obtenerMontoToTalCuotasPagadas....")
    var montoTotal = 0;
    $.ajax({
        type: 'get',
        url: urlApiPrestamos + '/prestamos/get/sum/cuotas-pagadas/' + idPrestamo,
        success: function(response) {
            if (response && !isNaN(parseFloat(response))) {
                montoTotal = parseFloat(response);
                montoTotalCuotasPagadas = montoTotal;
            }
        },
        error: function(jqXHR, textStatus, errorThrown) {
            console.error("Error al obtener monto total de cuotas pagadas: " + textStatus + ", " + errorThrown);
            swal({
                title: "Error",
                text: 'Error al obtener el monto total de cuotas pagadas. Intente en unos minutos.',
                type: "error",
                confirmButtonText: "Aceptar"
            }).catch(swal.noop);
        }
    });
    return montoTotal;
}

//************************************************* REPRESENTANTES *****************************************************/

function cargarRepresentantes(){
    console.log("cargando representantes de prestamo con id: " + idPrestamo);
    $.ajax({
        url: urlApiPrestamos + '/prestamos/representantes/list/' + idPrestamo,
        type: 'get',
        contentType: 'application/json',
        beforeSend: function() {
            $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Cargando...</h1>' });
        },
        success: function(response) {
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
                data: response,
                scrollX : true,
                responsive: true,
                pageLength: 10,
                bDestroy: true,
                bFilter: false,
                bLengthChange: false,
                columns: [
                    { "title" : "N°",
                        "width" : "40px",
                        "data": "ZonaId",
                        "orderable": false
                    },
                    { "title" : "NOMBRES Y APELLIDOS",
                        "width" : "200px",
                        "data": "RepresentanteNombres",
                        "orderable": false
                    },
                    { "title" : "TELEFONO", "width" : "100px", "data": "RepresentanteCelular", "orderable": false },
                    { "title" : "CORREO", "width" : "200px", "data": "RepresentanteCorreo", "orderable": false },
                    { "title" : "ES ACTUAL",
                        "width" : "70px",
                        "data": null,
                        "orderable": false,
                        "render" : function (data, type, row) {
                            return data.EsActual == true ? 'SI' : 'NO';
                        }
                    },
                    { "title" : "FECHA INICIO",
                        "width" : "110px",
                        "data": null,
                        "orderable": false,
                        "render" : function (data, type, row) {
                            return main.toFormatDateDDMMYYYY(data.FechaInicio);
                        }
                    },
                    { "title" : "FECHA FIN",
                        "width" : "110px",
                        "data": null,
                        "orderable": false,
                        "render" : function (data, type, row) {
                            return main.toFormatDateDDMMYYYY(data.FechaFin);
                        }
                    },
                    { "title" : "OPCIONES",
                        "width" : "200px",
                        "data": null, "orderable": false,
                        "render" : function (data, type, row) {
                            if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_ADMINISTRATIVO) {
                                return '<button class="btn btn-primary btn-xs" type="button" onclick="editarRepresentante(\''+data.PrestamoRepresentanteId  + '\', \''+data.ZonaId +'\', \''+data.CongregacionId + '\', \''+data.RepresentantePastorId + '\', \''+data.RepresentanteCelular +'\', \''+data.RepresentanteCorreo +'\', \''+data.EsActual +'\', \''+data.FechaInicio +'\', \''+data.FechaFin +'\')" data-bs-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i>EDITAR</button>'
                                    + '&nbsp;' +
                                    '<button class="btn btn-warning btn-xs" type="button" onclick="eliminarRepresentante(\''+data.PrestamoRepresentanteId  + '\')" data-bs-toggle="tooltip" title="Eliminar"><i class="fas fa-trash"></i>ELIMINAR</button>';
                            }else if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_CLIENTE) {
                                return '<button class="btn btn-primary btn-xs" type="button" onclick="editarRepresentante(\''+data.PrestamoRepresentanteId  + '\', \''+data.ZonaId +'\', \''+data.CongregacionId + '\', \''+data.RepresentantePastorId + '\', \''+data.RepresentanteCelular +'\', \''+data.RepresentanteCorreo +'\', \''+data.EsActual +'\', \''+data.FechaInicio +'\', \''+data.FechaFin +'\')" data-bs-toggle="tooltip" title="Ver"><i class="fas fa-eye"></i>VER</button>';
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
            }).draw();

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


$("#btnAgregarRepresentante").click(function() {
    //mostrar modal de agregar representante
    var modal = new bootstrap.Modal(document.getElementById('prestamoRepresentanteModal'));
    modal.show();

    $('#prestamoRepresentanteForm')[0].reset();
    cargarZonasRepresentante();
    prestamoRepresentanteFormSettings(-1);
    //limpiar campos del modal

    //inicializar validaciones
    $('#prestamoRepresentanteForm').bootstrapValidator("resetForm",true);
    $("#prestamoRepresentanteModalTitle").text("AGREGAR REPRESENTANTE");
    $('#prestamoRepresentanteForm #hidPrestamoId').val($('#prestamoForm #hidPrestamoId').val());
    $('#prestamoRepresentanteForm #hidPrestamoRepresentanteId').val(-1);

    $('#prestamoRepresentanteForm #divFechaFin').show();

});

//crear funcion prestamoRepresentanteFormSettings
function prestamoRepresentanteFormSettings(idPrestamoRepresentante) {
    console.log("prestamoRepresentanteFormSettings : idPrestamoRepresentante=" + idPrestamoRepresentante);
    if ($('#prestamoRepresentanteForm').data('bootstrapValidator')) {
        console.log("bootstrapValidator ya existe, destruyendo...");
        $('#prestamoRepresentanteForm').bootstrapValidator('destroy');
    }

    $('#prestamoRepresentanteForm').bootstrapValidator({
        feedbackIcons: {
            valid: 'glyphicon glyphicon-ok',
            invalid: 'glyphicon glyphicon-remove',
            validating: 'glyphicon glyphicon-refresh'
        },
        fields: {
            'zona': {
                validators: {
                    notEmpty: {
                        message: 'El campo Zona es obligatorio'
                    }
                }
            },
            'iglesia': {
                validators: {
                    notEmpty: {
                        message: 'El campo Iglesia es obligatorio'
                    }
                }
            },
            'persona': {
                validators: {
                    notEmpty: {
                        message: 'El campo Persona es obligatorio'
                    }
                }
            },
            'telefono': {
                validators: {
                    notEmpty: {
                        message: 'El campo Teléfono es obligatorio'
                    }
                }
            },
            'correo': {
                validators: {
                    notEmpty: {
                        message: 'El campo Correo es obligatorio'
                    }
                }
            },
            'fechaInicio': {
                validators: {
                    notEmpty: {
                        message: 'El campo Fecha de Inicio es obligatorio'
                    }
                }
            },
            'fechaFin': {
                validators: {
                    notEmpty: {
                        message: 'El campo Fecha de Fin es obligatorio'
                    }
                }
            }

        }
    }).on('success.form.bv', function (e, data) {
        e.preventDefault();
        var $form = $(e.target);
        main.toUpperCaseInputs();
        var payload = {
            "PrestamoId": parseInt(idPrestamo),
            "ZonaId": parseInt($('#prestamoRepresentanteForm #zona').val()),
            "CongregacionId": parseInt($('#prestamoRepresentanteForm #iglesia').val()),
            "RepresentantePastorId": parseInt($('#prestamoRepresentanteForm #persona').val()),
            "RepresentanteCelular": $('#prestamoRepresentanteForm #telefono').val(),
            "RepresentanteCorreo": $('#prestamoRepresentanteForm #correo').val(),
            "FechaInicio": $('#prestamoRepresentanteForm #fechaInicio').val(),
            //"FechaInicioDesc": new Date( $('#prestamoRepresentanteForm #fechaInicio').val() ).toISOString(),
            "FechaFin": $('#prestamoRepresentanteForm #fechaFin').val() || null,
            "EsActual": $('#prestamoRepresentanteForm #esActual').is(':checked') ? 1 : 0,
            "UsuarioCreacion": null,
            "UsuarioModificacion" : null
        };

        var url;
        if(idPrestamoRepresentante === -1){
            url = urlApiPrestamos + "/prestamos/representantes/insert";
            payload.UsuarioCreacion = $('#prestamoForm #hidUsuarioId').val();
        }else {
            url = urlApiPrestamos + "/prestamos/representantes/update/" + idPrestamoRepresentante;
            payload.UsuarioModificacion = $('#prestamoForm #hidUsuarioId').val();
        }

        console.log("payload: representante....");
        console.log(payload);

        console.log("url: " + url);
        $('#prestamoRepresentanteModal').modal('hide');

        $.ajax({
            type: 'post',
            url: url,
            data: JSON.stringify(payload),
            contentType: "application/json",
            beforeSend: function () {
                $.blockUI({message: '<h1><img src="../../img/busy.gif"/>Grabando...</h1>'});
            },
            success: function (response) {
                swal({
                    title: "&Eacute;xito",
                    text: "DATOS REGISTRADOS EXITOSAMENTE",
                    type: "success",
                    timer: 2500,
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
                cargarRepresentantes();
            },
            error: function (error) {
                console.log("error al grabar representante", error);
                swal({
                    title: "Error",
                    text: 'Error al grabar Representante. Intente en unos minutos.',
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
            }
        });
        //end ajax
    });

}

function editarRepresentante(PrestamoRepresentanteId, zonaId, iglesiaId, personaId, telefono, correo, esActual, fechaInicio, fechaFin) {
    console.log("editarRepresentante....esActual = " + esActual);
    var modal = new bootstrap.Modal(document.getElementById('prestamoRepresentanteModal'));
    modal.show();

    //inicializar validaciones
    $('#prestamoRepresentanteForm').bootstrapValidator("resetForm",true);

    $('#prestamoRepresentanteForm #zona').focus();
    prestamoRepresentanteFormSettings(PrestamoRepresentanteId);

    $('#prestamoRepresentanteForm #hidPrestamoRepresentanteId').val(PrestamoRepresentanteId);
    cargarZonasRepresentante();
    setTimeout(function() {
        $('#prestamoRepresentanteForm #zona').val(zonaId);
    }, 1000);
    cargarIglesiasRepresentante(zonaId, iglesiaId);
    $('#prestamoRepresentanteForm #persona').val(personaId);
    $('#prestamoRepresentanteForm #telefono').val(telefono);
    $('#prestamoRepresentanteForm #correo').val(correo);
    $('#prestamoRepresentanteForm #fechaInicio').val(main.toFormatDateYYYYMMDD(fechaInicio));
    if(esActual == "true"){
        $('#prestamoRepresentanteForm #esActual').prop('checked', true);
        $('#prestamoRepresentanteForm').bootstrapValidator('enableFieldValidators', 'fechaFin', false);
        //$('#prestamoRepresentanteForm').bootstrapValidator('revalidateField', 'fechaFin');
        $('#prestamoRepresentanteForm #divFechaFin').hide();
    }else{
        $('#prestamoRepresentanteForm #esActual').prop('checked', false);
        $('#prestamoRepresentanteForm #fechaFin').prop('disabled', false);
        $('#prestamoRepresentanteForm').bootstrapValidator('enableFieldValidators', 'fechaFin', true);
        $('#prestamoRepresentanteForm #divFechaFin').show();
    }
    $('#prestamoRepresentanteForm input, #prestamoRepresentanteForm select, #prestamoRepresentanteForm textarea').prop('disabled', true);
    //$('#prestamoForm button').prop('disabled', true);
    $('#btnAgregarRepresentante').prop('disabled', true);
    if(fechaFin == null){
        $('#prestamoRepresentanteForm #fechaFin').val("");
    }else{
        $('#prestamoRepresentanteForm #fechaFin').val(main.toFormatDateYYYYMMDD(fechaFin));
    }
    $('#prestamoRepresentanteForm #hidPrestamoId').val(idPrestamo);

    if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_CLIENTE) {
        $("#prestamoRepresentanteModalTitle").text("VER REPRESENTANTE");
        $('#prestamoRepresentanteForm #btnGrabar').prop('disabled', true);
    }else if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_ADMINISTRATIVO) {
        $("#prestamoRepresentanteModalTitle").text("EDITAR REPRESENTANTE");

    }

}

function eliminarRepresentante(PrestamoRepresentanteId) {
    console.log("eliminarRepresentante PrestamoRepresentanteId:" + PrestamoRepresentanteId);
    swal({
        title: "Eliminar",
        text: '¿Est\u00E1 seguro de eliminar el Representante?',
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
                    url : urlApiPrestamos + '/prestamos/representantes/delete/' + PrestamoRepresentanteId ,
                    data: JSON.stringify({ UsuarioEliminacion: parseInt($('#hidUsuarioId').val()) }),
                    contentType: 'application/json',
                    success : function(response) {
                            console.log("representante eliminado");
                            swal({
                                title : "&Eacute;xito",
                                text: 'Representante eliminado',
                                type : "success",
                                timer : 2500,
                                confirmButtonText : "Aceptar"
                            }).catch(swal.noop);
                            cargarRepresentantes();

                    },
                    error: function(error) {
                        console.log("error al eliminar representante", error);
                        swal({
                            title: "Error",
                            text: 'Error al eliminar Representante. Intente en unos minutos.',
                            type: "error",
                            confirmButtonText: "Aceptar"
                        }).catch(swal.noop);
                    }
                });
            }
        }
    ).catch(swal.noop);
}

//*****************zonas*******************************************************************************************//
function cargarZonasRepresentante() {
    var filZona = $('#prestamoRepresentanteForm #zona');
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

$("#prestamoRepresentanteForm select[name='zona']").on("change", function() {
    console.log("change zona rep");
    var zonaId = $(this).val();
    var iglesiaSelect = $("#prestamoRepresentanteForm #iglesia");
    iglesiaSelect.empty().append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: urlApiPrestamos + "/iglesias/get/lista/byzona/" + zonaId,
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="../../img/busy.gif" /></h1>' });
        },
        success: function(response) {
            console.log("response change zona rep:");
            console.log(response);
            response.forEach(function(item) {
                iglesiaSelect.append('<option value="' + item.CongregacionId + '">' + item.Nombre + '</option>');
            });
        },
        error: function(err) {
            console.error('Error fetching data from iglesias: ', err);
        }
    });
});

//*****************iglesias*******************************************************************************************//
$("#prestamoRepresentanteForm select[name='iglesia']").on("change", function() {
    console.log("change iglesia");
    var iglesiaId = $(this).val();
    var personaSelect = $("#prestamoRepresentanteForm #persona");
    personaSelect.empty().append('<option value="">- SELECCIONAR -</option>');
    $.ajax({
        type: 'get',
        url: urlApiPrestamos + "/iglesias/get/responsable/" + iglesiaId,
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="../../img/busy.gif" /></h1>' });
        },
        success: function(response) {
            console.log("response change iglesia:");
            console.log(response)
            var responsable = response;
            personaSelect.append('<option selected value="' + responsable.PastorId + '">' + responsable.PASTOR + '</option>');
            $('#prestamoRepresentanteForm').bootstrapValidator('enableFieldValidators', 'persona', false);
            $('#prestamoRepresentanteForm').bootstrapValidator('revalidateField', 'persona');

        },
        error: function(err) {
            console.error('Error fetching data from iglesias: ', err);
        }
    });
});

function cargarIglesiasRepresentante(zonaId, iglesiaId) {
    console.log("cargarIglesiasRepresentante");
    var iglesiaSelect = $("#prestamoRepresentanteForm #iglesia");
    iglesiaSelect.empty().append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: urlApiPrestamos + "/iglesias/get/lista/byzona/" + zonaId,
        beforeSend: function(){
            $.blockUI({ message: '<h1><img src="../../img/busy.gif" /></h1>' });
        },
        success: function(response) {
            console.log("response change zona rep:");
            console.log(response);
            response.forEach(function(item) {
                if(parseInt(item.CongregacionId) == iglesiaId){
                    iglesiaSelect.append('<option selected value="' + item.CongregacionId + '">' + item.Nombre + '</option>');

                }else {
                    iglesiaSelect.append('<option value="' + item.CongregacionId + '">' + item.Nombre + '</option>');

                }
            });
        },
        complete: function() {
            $.unblockUI();
            iglesiaSelect.trigger('change');
        },
        error: function(err) {
            console.error('Error fetching data from iglesias: ', err);
        }
    });
}

//******************************************************************************************************************
$(document).on('change', '#prestamoRepresentanteForm #esActual', function() {
    console.log("change esActual");
    if ($(this).is(':checked')) {
        console.log("change btnAggregar1");
        $('#prestamoRepresentanteForm #fechaFin').val("");
        $('#prestamoRepresentanteForm #fechaFin').prop('disabled', true);
        $('#prestamoRepresentanteForm').bootstrapValidator('enableFieldValidators', 'fechaFin', false);
        $('#prestamoRepresentanteForm').bootstrapValidator('revalidateField', 'fechaFin');
        $('#prestamoRepresentanteForm #divFechaFin').hide();
        $('#prestamoRepresentanteForm #btnGrabar').prop('disabled', false);
    } else {
        $('#prestamoRepresentanteForm #fechaFin').val("");
        $('#prestamoRepresentanteForm #fechaFin').prop('disabled', false);
        $('#prestamoRepresentanteForm').bootstrapValidator('enableFieldValidators', 'fechaFin', true);
        $('#prestamoRepresentanteForm #divFechaFin').show();
        console.log("change btnAggregar2");
    }
    $('#prestamoRepresentanteForm').bootstrapValidator('revalidateField', 'esActual');
} );

//********************************************* ADJUNTOs **************************************************************//

$("#btnAgregarAdjunto").click(function() {
    var idPrestamo = $("#prestamoForm #hidPrestamoId").val();
    console.log("btnAgregarAdjunto..");
    console.log(idPrestamo);

    var modal = new bootstrap.Modal(document.getElementById('prestamoAdjuntoModal'));
    modal.show();

    cargarSelectTipoDocumentoAdjunto();
    $("#prestamoAdjuntoModalTitle").text("AGREGAR ARCHIVO ADJUNTO");
    $('#prestamoAdjuntoForm').bootstrapValidator("resetForm",true);

    prestamoAdjuntoFormSettings(-1);
    $('#prestamoAdjuntoForm #hidPrestamoId').val(idPrestamo);
    $('#prestamoAdjuntoForm #observaciones').val("");
    $('#prestamoAdjuntoForm #hidPrestamoAdjuntoId').val(-1);
    $("#prestamoAdjuntoForm #adjuntoDiv").show();
    $("#prestamoAdjuntoForm #actualizaAdjDiv").hide();
});

function cargarSelectTipoDocumentoAdjunto() {
    console.log("cargarSelectTipoDocumentoAdjunto...");
    var $selectTipoDocumentoAdjunto = $('#prestamoAdjuntoForm #parametroIdTipoAdjuntoId');
    $selectTipoDocumentoAdjunto.empty();
    $selectTipoDocumentoAdjunto.append('<option value="">- SELECCIONAR -</option>');
    var url = urlApiParametros + "/parametros/list/get/bycode/" + CONST_COD_PAR_TIP_DOC_ADJUNTO;
    console.log("url=" + url);
    $.ajax({
        type: 'get',
        url: url,
        success: function(response) {
            console.log("response parametros tipo adjunto:", response);
            response.forEach(function(d, i) {
                console.log("d.ParametroId:" + d.ParametroId);
                $selectTipoDocumentoAdjunto.append('<option value="'+d.ParametroId+'">'+d.Descripcion+'</option>');
            });
        }
    });

}

function cargarSelectTipoDocumentoAdjuntoEdit(parametroIdTipoAdjuntoId){
    console.log("cargarSelectTipoDocumentoAdjuntoEdit");
    var $selectTipoDocumentoAdjunto = $('#prestamoAdjuntoForm #parametroIdTipoAdjuntoId');
    $selectTipoDocumentoAdjunto.empty();
    $selectTipoDocumentoAdjunto.append('<option value="">- SELECCIONAR -</option>');
    var url = urlApiParametros + "/parametros/list/get/bycode/" + CONST_COD_PAR_TIP_DOC_ADJUNTO;
    console.log("url=" + url);

        $.ajax({
        type: 'get',
        url: url,
        success: function(response) {
            console.log("response parametros tipo adjunto:", response);
            response.forEach(function(d, i) {
                if(parseInt(parametroIdTipoAdjuntoId) === d.ParametroId){
                    $selectTipoDocumentoAdjunto.append('<option selected value="'+d.ParametroId+'">'+d.Descripcion+'</option>');
                }else {
                    $selectTipoDocumentoAdjunto.append('<option value="'+d.ParametroId+'">'+d.Descripcion+'</option>');
                }
            });
        }
    });

}
function prestamoAdjuntoFormSettings(idPrestamoAdjunto) {
    console.log("prestamoAdjuntoFormSettings : idPrestamoAdjunto=" + idPrestamoAdjunto);
    if ($('#prestamoAdjuntoForm').data('bootstrapValidator')) {
        console.log("bootstrapValidator ya existe, destruyendo...");
        $('#prestamoAdjuntoForm').bootstrapValidator('destroy');
    }
    $("#prestamoAdjuntoForm").bootstrapValidator({
        feedbackIcons: {
            valid: 'glyphicon glyphicon-ok',
            invalid: 'glyphicon glyphicon-remove',
            validating: 'glyphicon glyphicon-refresh'
        },
        fields: {
            'parametroIdTipoAdjuntoId' : {
                validators: {
                    notEmpty: {
                        message: 'El campo Tipo de Adjunto es obligatorio'
                    },
                }
            },
            'archivo': {
                validators: {
                    callback: {
                        message: 'El archivo es obligatorio',
                        callback: function(value, validator, $field) {
                            var ingresoFue = $('#prestamoAdjuntoForm #actualizarAdjunto').is(':checked');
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
                        message: 'El archivo seleccionado no es v\u00e1lido'
                    }
                }
            },
            'observaciones': {
                validators: {
                    stringLength: {
                        max: 1000,
                        message: 'El campo Observaciones es m\u00E1ximo 1000 caracteres'
                    }
                }
            }
        }
    }).on('success.form.bv', function (e, data) {
        e.preventDefault();
        var $form = $(e.target);
        main.toUpperCaseInputs();
        var form = $('#prestamoAdjuntoForm')[0];
        var formData = new FormData();
            //0new FormData(form);
        const archivo = document.getElementById("archivo");
        // Validación: Si se seleccionó un archivo
        const adjuntar = false;
        if(idPrestamoAdjunto == -1){
            console.log("nuevo adjunto");

            if (archivo.files.length==0) {
                swal({
                    title: "Error",
                    text: 'Debe seleccionar un archivo.',
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
            }else {
                $("#prestamoAdjuntoModal").modal("hide");
                var file = $('#archivo').prop('files')[0];
                console.log("ingreso archivo nuevo adjunto.....");
                formData.append('file', file);
                formData.append("PrestamoId", parseInt(idPrestamo));
                formData.append("ParametroIdTipoAdjuntoId", parseInt($('#prestamoAdjuntoForm #parametroIdTipoAdjuntoId').val()));
                formData.append("Observacion", $('#prestamoAdjuntoForm #observaciones').val());
                formData.append("UsuarioCreacion", parseInt($('#prestamoForm #hidUsuarioId').val()));


                console.log("formData:");
                console.log(formData);

                $.ajax({
                    type : 'post',
                    url : urlApiPrestamos + '/prestamos/adjuntos/upload',
                    data : formData,
                    beforeSend: function() {
                        $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Grabando...</h1>' });
                    },
                    processData : false,
                    contentType : false,
                    cache : false,
                    mimeType: 'multipart/form-data',
                    success : function(response) {
                        //var respuesta = JSON.parse(response);
                        console.log("response:");
                        console.log(response);
                        swal({
                            title : "&Eacute;xito",
                            text: 'Datos grabados exitosamente',
                            type : "success",
                            timer : 2500,
                            confirmButtonText : "Aceptar"
                        }).catch(swal.noop);

                        cargarDocAdjuntos();

                    },
                    error: function(err) {
                        console.error('Error al adjuntar archivo:', err);
                        swal({
                            title: "Error",
                            text: 'Error al agregar archivo adjunto. Intente en unos minutos.',
                            type: "error",
                            confirmButtonText: "Aceptar"
                        }).catch(swal.noop);
                    },
                    complete: function() {
                        $.unblockUI();
                    }
                }); //end ajax
            }//end if
        }else {
            console.log("editando adjunto");
            var irGrabar= false;
            var irGrabarSinArchivo= false;
            var checkAdjuntar = $('#prestamoAdjuntoForm #actualizarAdjunto').is(':checked');
            var urlUpdate;
            if ( checkAdjuntar ) {
                if (archivo.files.length>0) {
                    //adjunta nuevo archivo
                    irGrabar = true;
                    var file = $('#archivo').prop('files')[0];
                    console.log("ingreso archivo editar adjunto.....");
                    urlUpdate = urlApiPrestamos + '/prestamos/adjuntos/update/upload';
                    var formDataUpdate = new FormData();
                    formDataUpdate.append('file', file);
                    formDataUpdate.append("ParametroIdTipoAdjuntoId", parseInt($('#prestamoAdjuntoForm #parametroIdTipoAdjuntoId').val()));
                    formDataUpdate.append("Observacion", $('#prestamoAdjuntoForm #observaciones').val());
                    formDataUpdate.append("UsuarioModificacion", parseInt($('#prestamoForm #hidUsuarioId').val()));
                }else {
                    //mostrar mensaje
                    swal({
                        title: "Error",
                        text: 'Debe seleccionar un archivo.',
                        type: "error",
                        confirmButtonText: "Aceptar"
                    }).catch(swal.noop);
                }
            }else {
                //no adjunta nuevo archivo, solo actualiza tipo de adjunto y observaciones
                irGrabarSinArchivo = true;
                console.log("editar adjunto grabar sin archivo.....");
                urlUpdate = urlApiPrestamos + '/prestamos/adjuntos/updatebyid/' + idPrestamoAdjunto;
                var formDataUpdate = {
                    "ParametroIdTipoAdjuntoId" :parseInt($('#prestamoAdjuntoForm #parametroIdTipoAdjuntoId').val()),
                    "Observacion": $('#prestamoAdjuntoForm #observaciones').val(),
                    "UsuarioModificacion": parseInt($('#prestamoForm #hidUsuarioId').val())
                }
            }

            if (irGrabar){
                $("#prestamoAdjuntoModal").modal("hide");
                console.log("formData update:");
                console.log(formDataUpdate);
                console.log("urlUpdate=" + urlUpdate);
                $.ajax({
                    type : 'post',
                    url : urlUpdate,
                    data : formDataUpdate,
                    beforeSend: function() {
                        $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Grabando...</h1>' });
                    },
                    processData : false,
                    contentType : false,
                    cache : false,
                    mimeType: 'multipart/form-data',
                    success : function(response) {
                        //var respuesta = JSON.parse(response);
                        console.log("response:");
                        console.log(response);
                        swal({
                            title : "&Eacute;xito",
                            text: 'Datos grabados exitosamente',
                            type : "success",
                            timer : 2500,
                            confirmButtonText : "Aceptar"
                        }).catch(swal.noop);
                        cargarDocAdjuntos();
                    },
                    error: function(err) {
                        console.error('Error al actualizar adjunto:', err);
                        swal({
                            title: "Error",
                            text: 'Error al actualizar archivo adjunto. Intente en unos minutos.',
                            type: "error",
                            confirmButtonText: "Aceptar"
                        }).catch(swal.noop);
                    },
                    complete: function() {
                        $.unblockUI();
                    }
                }); //end ajax
            }

            if (irGrabarSinArchivo){
                $("#prestamoAdjuntoModal").modal("hide");
                console.log("formData update:");
                console.log(formDataUpdate);
                console.log("urlUpdate=" + urlUpdate);
                $.ajax({
                    type : 'post',
                    url : urlUpdate,
                    contentType: 'application/json',
                    data : JSON.stringify(formDataUpdate),
                    beforeSend: function() {
                        $.blockUI({ message: '<h1><img src="../../img/loading.gif" />Grabando...</h1>' });
                    },
                    success : function(response) {
                        //var respuesta = JSON.parse(response);
                        console.log("response:");
                        console.log(response);
                        swal({
                            title : "&Eacute;xito",
                            text: 'Datos grabados exitosamente',
                            type : "success",
                            timer : 2500,
                            confirmButtonText : "Aceptar"
                        }).catch(swal.noop);
                        cargarDocAdjuntos();
                    },
                    error: function(err) {
                        console.error('Error al actualizar adjunto:', err);
                        swal({
                            title: "Error",
                            text: 'Error al actualizar archivo adjunto. Intente en unos minutos.',
                            type: "error",
                            confirmButtonText: "Aceptar"
                        }).catch(swal.noop);
                    },
                    complete: function() {
                        $.unblockUI();
                    }
                }); //end ajax
            }

            
        } 
    });
}

$(document).on("change", "#prestamoAdjuntoForm #actualizarAdjunto", function() {
    console.log("change actualizarAdjunto");
    var ad = $(this).is(':checked');
    if (ad == true) {
        console.log("change adjuntar1");
        $("#prestamoAdjuntoForm #adjuntoDiv").css("display", "");
        $("#prestamoAdjuntoForm").bootstrapValidator('revalidateField', 'archivo');
    } else {
         console.log("change adjuntar2");
        $("#prestamoAdjuntoForm #adjuntoDiv").css("display", "none");
        $('#prestamoAdjuntoForm #btnGrabar').prop('disabled', false);
    }


});

function editarAdjunto(id, parametroIdTipoAdjuntoId, observacion) {
    console.log("editarAdjunto id :" + id);
    console.log("editarAdjunto parametroIdTipoAdjuntoId :" + parametroIdTipoAdjuntoId);
    console.log("editarAdjunto observacion :" + observacion);

    var modal = new bootstrap.Modal(document.getElementById('prestamoAdjuntoModal'));
    modal.show();
    $("#prestamoAdjuntoModalTitle").text("EDITAR ARCHIVO ADJUNTO");
    $('#prestamoAdjuntoForm').bootstrapValidator("resetForm",true);

    cargarSelectTipoDocumentoAdjuntoEdit(parametroIdTipoAdjuntoId);
    //inicializar validaciones
    prestamoAdjuntoFormSettings(id);
    $('#prestamoAdjuntoForm #hidPrestamoAdjuntoId').val(id);
    $('#prestamoAdjuntoForm #parametroIdTipoAdjuntoId').val(parametroIdTipoAdjuntoId);
    $('#prestamoAdjuntoForm #observaciones').val(observacion);
    $('#prestamoAdjuntoForm #parametroIdTipoAdjuntoId').focus();

    $("#prestamoAdjuntoForm #adjuntoDiv").hide();
    $("#prestamoAdjuntoForm #actualizaAdjDiv").show();
    $('#prestamoAdjuntoForm #actualizarAdjunto').prop('checked', false);
    
}

function eliminarAdjunto(id, filenameServer) {
    console.log("eliminarAdjunto id:" + id);
    console.log("eliminarAdjunto filenameServer:" + filenameServer);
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
                        $.blockUI({message: '<h1><img src="../../img/busy.gif"/>Eliminando...</h1>'});
                    },
                    url : contextPath + 'prestamo/adjuntos/delete/' + id  + '?filenameServer=' + filenameServer ,
                    success : function(response) {
                        if (response.status == 'SUCCESS') {
                            swal({
                                title : "&Eacute;xito",
                                text: 'Archivo adjunto eliminado',
                                type : "success",
                                timer : 3000,
                                confirmButtonText : "Aceptar"
                            }).catch(swal.noop);
                            cargarDocAdjuntos();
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
    var urlDescargar = contextPath + 'prestamo/adjuntos/descargar/' + filenameServer + '?nombreArchivo=' + nombreArchivo;
    window.open(urlDescargar, '_blank');
}

function previsualizarArchivoAdjunto(id, formato, nombreArchivo, nombreServer) {
    console.log("previsualizarArchivoAdjunto id:" + id);
    // var urlPrevisualizar = contextPath + 'prestamo/adjuntos/previsualizar/' + id + '?nombreArchivo=' + nombreArchivo + '&nombreServer=' + nombreServer;
    // $.blockUI({ message: '<h1><img src="../../img/busy.gif"/>Generando Vista...</h1>' });
    // var modal = new bootstrap.Modal(document.getElementById('previewModal'));
    // modal.show();
    // $("#previewDiv").text("Cargando...");
    // console.log("formato:" + formato);
    //
    // if (formato == 'PNG' || formato == 'png' || formato == 'JPEG' || formato == 'jpeg' || formato == 'JPG'
    //     || formato == 'jpg' || formato == 'GIF' || formato == 'gif') {
    //     $("#previewDiv").text("");
    //     $('#previewDiv').prepend('<img class="image-responsive" src="'+urlPrevisualizar+'" />');
    // } else if (formato == 'PDF' || formato == 'pdf' ) {
    //     PDFObject.embed(urlPrevisualizar, "#previewDiv", optionsPDFObject);
    // } else {
    //     $("#previewDiv").text('El archivo no se puede previsualizar.\nSolo se puede visualizar archivos con formato PNG, JPEG, JPG, GIF o PDF.\nClic en descargar para los demás formatos.');
    // }
    // setTimeout($.unblockUI, 3000);


        var urlPrevisualizar = contextPath + 'prestamo/adjuntos/previsualizar/' + id + '?nombreArchivo=' + nombreArchivo + '&nombreServer=' + nombreServer;
        $.blockUI({ message: '<h1><img src="../../img/busy.gif"/>Generando Vista...</h1>' });
        var modal = new bootstrap.Modal(document.getElementById('previewModal'));
        modal.show();
        $("#previewDiv").text("Cargando...");
        console.log("formato:" + formato);

        if (formato.toLowerCase() === 'pdf') {
            console.log("formato pdf");
            // Opciones para PDFObject (puedes personalizar)
            var options = {
                height: "500px"
            };
            if (PDFObject.supportsPDFs) {
                PDFObject.embed(urlPrevisualizar, "#previewDiv", options);
            } else {
                $("#previewDiv").html(
                    'Este navegador no soporta la previsualización de PDFs. <a href="' + urlPrevisualizar + '" target="_blank">Descargar PDF</a>'
                );
            }
        } else if (['png', 'jpeg', 'jpg', 'gif'].includes(formato.toLowerCase())) {
            console.log("formato imagen");
            $("#previewDiv").html('<img class="image-responsive" src="' + urlPrevisualizar + '" />');
        } else {
            console.log("formato no soportado");
            $("#previewDiv").text('El archivo no se puede previsualizar.\nSolo se puede visualizar archivos con formato PNG, JPEG, JPG, GIF o PDF.\nClic en descargar para los demás formatos.');
        }
        setTimeout($.unblockUI, 3000);


}

function cargarDocAdjuntos(){
    console.log("cargando doc ajuntos de prestamo con id: " + idPrestamo);
    $.ajax({
        url: urlApiPrestamos + '/prestamos/adjuntos/list/' + idPrestamo,
        type: 'get',
        contentType: 'application/json',
        beforeSend: function () {
            $.blockUI({message: '<h1><img src="../../img/loading.gif" />Cargando...</h1>'});
        },
        success: function (response) {
            console.log("response adjuntos...");
            console.log(response);
            var table = $('#documentosAdjuntosTable').DataTable({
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
                        "sFirst": "Primero",
                        "sLast": "Ultimo",
                        "sNext": "Siguiente",
                        "sPrevious": "Anterior"
                    }
                },
                scrollX: true,
                responsive: true,
                data: response,
                pageLength: 10,
                bDestroy: true,
                bFilter: false,
                bLengthChange: false,
                columns: [
                    {
                        "title": "N°",
                        "width": "40px",
                        "data": "DescripcionTipoAdjunto",
                        "orderable": false
                    },
                    {"title": "TIPO", "width": "170px", "data": "DescripcionTipoAdjunto", "orderable": false},
                    {"title": "FORMATO", "width": "90px", "data": "Formato", "orderable": false},
                    {"title": "OBSERVACIONES", "width": "150px", "data": "Observacion", "orderable": false},
                    {"title": "REGISTRADO POR", "width": "190px", "data": "UsuarioRegistro", "orderable": false},
                    {
                        "title": "OPCIONES",
                        "class": '',
                        "width": "130px",
                        "orderable": false,
                        "data": null,
                        "render" : function (data, type, row) {
                            if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_ADMINISTRATIVO) {
                                return '<a class="preVisualizarAdjButton btn btn-outline-info btn-xs"  onclick="previsualizarArchivoAdjunto(\'' + data.PrestamoAdjuntosId + '\', \'' + data.Formato + '\', \'' + data.NombreArchivo + '\', \'' + data.NombreServer + '\')" role="button" data-toggle="tooltip" title="Vista Previa"><i class="fas fa-eye"></i></a>'
                                    + '&nbsp;' +
                                    '<a class="editarReqAdjButton btn btn-outline-info btn-xs"  onclick="editarAdjunto(\'' + data.PrestamoAdjuntosId + '\', \'' + data.ParametroIdTipoAdjuntoId + '\', \'' + data.Observacion + '\')" role="button"  data-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i></a>'
                                    +
                                    '&nbsp;' +
                                    '<a class="eliminarReqAdjButton btn btn-outline-info btn-xs" onclick="eliminarAdjunto(\'' + data.PrestamoAdjuntosId + '\', \'' + data.NombreServer + '\')" role="button" data-toggle="tooltip" title="Eliminar"><i class="fas fa-trash"></i></a>'
                                    + '&nbsp;' +
                                    '<a class="descargarAdjButton btn btn-outline-info btn-xs"  onclick="descargarArchivoAdjunto(\'' + data.NombreServer + '\', \'' + data.NombreArchivo + '\')" role="button" data-toggle="tooltip" title="Descargar"><i class="fas fa-download"></i></a>';
                            }else if(parseInt(idParametroTipoUsuario) == CONST_ID_PARAM_TIPO_USUARIO_CLIENTE) {
                                return '<a class="preVisualizarAdjButton btn btn-outline-info btn-xs"  onclick="previsualizarArchivoAdjunto(\'' + data.PrestamoAdjuntosId + '\', \'' + data.Formato + '\', \'' + data.NombreArchivo + '\', \'' + data.NombreServer + '\')" role="button" data-toggle="tooltip" title="Vista Previa"><i class="fas fa-eye"></i></a>'
                                    + '&nbsp;' +
                                    '<a class="descargarAdjButton btn btn-outline-info btn-xs"  onclick="descargarArchivoAdjunto(\'' + data.NombreServer + '\', \'' + data.NombreArchivo + '\')" role="button" data-toggle="tooltip" title="Descargar"><i class="fas fa-download"></i></a>';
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
            }).draw();

        },
        error: function (err) {
            console.error('Error al cargar adjuntos:', err);
            swal({
                title: "Error",
                text: 'Error al cargar Archivos Adjuntos. Intente en unos minutos.',
                type: "error",
                confirmButtonText: "Aceptar"
            }).catch(swal.noop);
        },
        complete: function () {
            $.unblockUI();
        }
    });
}

// funcion on change en el campo montoSoles
$('#prestamoForm #montoSoles').on('change', function() {
    console.log("change montoSoles ..");
    //onbtiene monto en soles
    var montoSoles = $(this).val();
    //compara con el valor de montoSolesPrestamoOriginal
    if(montoSolesPrestamoOriginal != null && montoSolesPrestamoOriginal != undefined){
            if (parseFloat(montoSoles) !== parseFloat(montoSolesPrestamoOriginal)) {
                console.log("montoSoles cambio, no es igual a montoSolesPrestamoOriginal");
                //mostrar mensaje no se puede editar compra de deuda
                swal({
                    title: "Error",
                    text: "No se puede modificar el Monto del Pr\u00e9stamo porque ya tiene un Cronograma registrado.",
                    type: "error",
                    confirmButtonText: "Aceptar"
                }).catch(swal.noop);
                $(this).val(montoSolesPrestamoOriginal);
            }    
            
    }
  
});
