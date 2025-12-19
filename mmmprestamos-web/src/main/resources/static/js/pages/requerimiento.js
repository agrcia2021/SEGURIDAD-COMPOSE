//VARIABLES
var requerimientosTable;
//************************************ READY ************************************************************
$(document).ready(function() {
    $('[data-toggle="tooltip"]').tooltip();
    $(document).ajaxStop($.unblockUI);
    //areaFormSettings(urlEndpoint, -1);
    $.blockUI({ message: '<h1><img src="img/busy.gif" />Cargando...</h1>' });
    validarUsuario();
    $.unblockUI();

});

/************************************************************************************/

$("#reqFiltrosForm #btnBuscar").click(function() {
    console.log("reqFiltrosForm btnBuscar.....")
    // $('#requerimientosTable').DataTable().ajax.reload();
    cargarRequerimiientosTable();
});

/*****************************FUNCIONES ************************************************/
function validarUsuario() {
    var result;
    var usuarioCodigo = $('#reqFiltrosForm #hidUsuarioCodigo').val();
    console.log("validarUsuario   usuarioCodigo=" + usuarioCodigo);
    $.ajax({
        type: 'get',
        url: urlApiMantenimiento + "/mantenimiento/usuarios/byCode/" + usuarioCodigo,
        success: function(response) {
            console.log("resultado=");
            console.log(response);
            var esJefeArea;
            var puedeVerOtrasAreas;
            var puedeRevisar;
            var puedePagar;
            var puedeAutorizar;
            var puedeFinalizar;
            var otrasAreas = response.PuedeVerOtrasAreas;
            if(otrasAreas == true){
                puedeVerOtrasAreas = 1;
            }else {
                puedeVerOtrasAreas = 0;
                $('#reqFiltrosForm #hidAreaId').val(response.AreaId);
            }

            if(response.EsJefeArea == true){
                esJefeArea = 1;
            }else {  esJefeArea = 0; }

            if(response.PuedeRevisar == true){
                puedeRevisar = 1;
            }else {  puedeRevisar = 0; }

            if(response.PuedePagar == true){
                puedePagar = 1;
            }else {  puedePagar = 0; }

            if(response.PuedeAutorizar == true){
                puedeAutorizar = 1;
            }else {  puedeAutorizar = 0; }

            if(response.PuedeFinalizar == true){
                puedeFinalizar = 1;
            }else {  puedeFinalizar = 0; }

            console.log("puedeVerOtrasAreas=" + puedeVerOtrasAreas);
            console.log("puedeAutorizar=" + puedeAutorizar);
            console.log("puedePagar=" + puedePagar);
            console.log("puedeFinalizar=" + puedeFinalizar);
            console.log("puedeRevisar=" + puedeRevisar);
            console.log("esJefeArea=" + esJefeArea);

            $('#reqFiltrosForm #hidUsuarioPuedeVerOtrasAreas').val(puedeVerOtrasAreas);
            //return true;
            console.log("usuario validado");
            cargarSelectAreas(puedeVerOtrasAreas, response.AreaId);
            cargarRequerimiientosTable();
            //cargarSelectEstadoRequerimiento();
            sessionStorage.setItem("usuario.EsJefeArea", esJefeArea.toString() );
            sessionStorage.setItem("usuario.PuedeVerOtrasAreas", puedeVerOtrasAreas.toString() );
            sessionStorage.setItem("usuario.PuedeRevisar", puedeRevisar.toString() );
            sessionStorage.setItem("usuario.PuedePagar", puedePagar.toString() );
            sessionStorage.setItem("usuario.PuedeAutorizar", puedeAutorizar.toString() );
            sessionStorage.setItem("usuario.PuedeFinalizar", puedeFinalizar.toString() );
            sessionStorage.setItem("usuario.AreaId", response.AreaId.toString() );
            sessionStorage.setItem("usuario.Nombres", response.Nombres );
            sessionStorage.setItem("usuario.Id", response.UsuarioComprasId.toString() );
        },
        error: function(error) {
            swal({
                     title : "Error",
                     text: 'El usuario ' + usuarioCodigo +  ' no se encuentra registrado en el Sistema de Compras ',
                type : "error",
                confirmButtonText : "Aceptar"
            }).catch(swal.noop);

            //return false;

            console.log("usuario no registrado");
            //deshabilitar botones y select
            var $btnBuscar = $('#reqFiltrosForm #btnBuscar');
            $btnBuscar.prop( "disabled", true );

            var $btnAgregar = $('#agregarReq');
            $btnAgregar.hide();

        }
    });

}

function cargarSelectEstadoRequerimiento() {
    var $selectEstadoReq = $('#reqFiltrosForm #estadoRequerimientoId');
    $selectEstadoReq.empty();
    $selectEstadoReq.append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: urlApiParametros + "/list/byCodigo/" + CONST_COD_PAR_EST_REQ,
        success: function(response) {
            response.forEach(function(d, i) {
                $selectEstadoReq.append('<option value="'+d.parametroId+'">'+d.descripcion+'</option>');
            });
        }
    });

}

$(document).on('change', '#reqFiltrosForm #areaId', function() {
    console.log("on change areaId:" + $(this).val() );
    $('#reqFiltrosForm #hidAreaId').val($(this).val());
});

function cargarSelectAreas(puedeVerOtrasAreas, areaId){
    var $selectAreaId = $('#reqFiltrosForm #areaId');
    $selectAreaId.empty();
    $selectAreaId.append('<option value="">- SELECCIONAR -</option>');

    $.ajax({
        type: 'get',
        url: urlApiMantenimiento + "/mantenimiento/areas/get/list",
        success: function(response) {
            response.data.forEach(function(d, i) {
                if(d.AreaId == areaId){
                    if(puedeVerOtrasAreas == 0){
                        $selectAreaId.append('<option value="'+d.AreaId+'" selected>'+d.Nombre+'</option>');
                    }else {
                        $selectAreaId.append('<option value="'+d.AreaId+'">'+d.Nombre+'</option>');
                    }

                }else {
                    $selectAreaId.append('<option value="'+d.AreaId+'">'+d.Nombre+'</option>');
                }
            });
        }
    });

    if(puedeVerOtrasAreas == 0){
     //deshabilitar
        $selectAreaId.prop( "disabled", true );
    }

}


function cargarRequerimiientosTable() {

  var table = $('#requerimientosTable').DataTable({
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
          url : contextPath + 'requerimientos/list',
          type : 'post',
          data : function(d) {
              d.filAreaId = $("#reqFiltrosForm #hidAreaId").val();
              d.filEstadoId = $("#reqFiltrosForm #estadoRequerimientoId").val();
              d.filUsuarioPuedeVerOtrasAreas = $('#reqFiltrosForm #hidUsuarioPuedeVerOtrasAreas').val();
          }
      },
      columns: [
          { "title" : "N°",
            "width" : "30px",
            "data": "numItem",
            "orderable": false
          },
          { "title" : "CODIGO", "width" : "90px", "data": "codigo", "orderable": false },
          { "title" : "ITEMS", "width" : "160px", "data": "items", "orderable": false },
          { "title" : "FECHA DE REGISTRO",
            "width" : "80px",
            "data": null,
            "orderable": false,
            "render" : function (data, type, row) {
                  return main.toFormatDateDDMMYYYYHHMM(data.fechaRegistro);
            }
          },
          { "title" : "AREA", "width" : "110px", "data": "areaNombre", "orderable": false },
          { "title" : "RESPONSABLE DE AREA", "width" : "150px", "data": "areaResponsable", "orderable": false },
          { "title" : "SOLICITANTE",
            "width" : "150px",
            "data": "solicitante",
            "orderable": false
          },
          { "title" : "ESTADO", "width" : "90px", "data": "estadoRequerimiento", "orderable": false },
          {
              "title": "OPCIONES",
              "class": '',
              "width": "70px",
              "orderable": false,
              "data": null,
              "render" : function (data, type, row) {
                  var estado = data.estadoRequerimiento;
                  if ( estado == "FINALIZADO"  ) {
                      return '<button class="editarReqButton btn btn-outline-info btn-xs"  onclick="verRequerimiento(\''+ data.requerimientoId +'\', \''+data.solicitante  + '\', \'' + data.codigo  + '\')" data-toggle="tooltip" title="Ver"><i class="fas fa-pencil-alt"></i></button>'
                          +
                          '&nbsp;' +
                      '<button class="verReporteButton btn btn-outline-info btn-xs" onclick="verReporteRequerimiento(\''+ data.requerimientoId +'\', \''+ estado + '\', \''+ data.areaNombre +'\', \''+ data.areaResponsable +'\', \''+ data.solicitante +'\', \''+ data.codigo +'\')" data-toggle="tooltip" title="Generar Reporte"><i class="fas fa-eye"></i></button>';
                  }else if (  estado == "ENVIADO" || estado == "RECHAZADO" || estado == "REVISADO" ) {
                      return '<button class="editarReqButton btn btn-outline-info btn-xs"  onclick="editarRequerimiento(\''+ data.requerimientoId +'\', \''+data.solicitante + '\', \''+ estado  + '\', \'' + data.codigo +'\')" data-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i></button>'
                          +
                          '&nbsp;' +
                          '<button class="verReporteButton btn btn-outline-info btn-xs" onclick="verReporteRequerimiento(\''+ data.requerimientoId +'\', \''+ estado + '\', \''+ data.areaNombre +'\', \''+ data.areaResponsable +'\', \''+ data.solicitante +'\', \''+ data.codigo +'\')" data-toggle="tooltip" title="Generar Reporte"><i class="fas fa-eye"></i></button>';
                  }else if (  estado == "NUEVO"  ) {
                      return '<button class="editarReqButton btn btn-outline-info btn-xs"  onclick="editarRequerimiento(\''+ data.requerimientoId +'\', \''+data.solicitante + '\', \''+ estado  + '\', \'' + data.codigo +'\')" data-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i></button>'
                          +
                          '&nbsp;' +
                          '<button class="eliminarReqButton btn btn-outline-info btn-xs" onclick="eliminarRequerimiento(\''+ data.requerimientoId + '\')" data-toggle="tooltip" title="Eliminar"><i class="fas fa-trash"></i></button>'
                          +
                          '&nbsp;' +
                          '<button class="verReporteButton btn btn-outline-info btn-xs" onclick="verReporteRequerimiento(\''+ data.requerimientoId +'\', \''+ estado + '\', \''+ data.areaNombre +'\', \''+ data.areaResponsable +'\', \''+ data.solicitante +'\', \''+ data.codigo +'\')" data-toggle="tooltip" title="Generar Reporte"><i class="fas fa-eye"></i></button>';
                  }else if (  estado == "PAGADO" || estado == "PENDIENTE" || estado == "AUTORIZADO" ) {
                      return '<button class="editarReqButton btn btn-outline-info btn-xs"  onclick="editarRequerimiento(\''+ data.requerimientoId +'\', \''+data.solicitante + '\', \''+ estado  + '\', \'' + data.codigo +'\')" data-toggle="tooltip" title="Editar"><i class="fas fa-pencil-alt"></i></button>'
                          +
                          '&nbsp;' +
                          '<button class="verReporteButton btn btn-outline-info btn-xs" onclick="verReporteRequerimiento(\''+ data.requerimientoId +'\', \''+ estado + '\', \''+ data.areaNombre +'\', \''+ data.areaResponsable +'\', \''+ data.solicitante +'\', \''+ data.codigo +'\')" data-toggle="tooltip" title="Generar Reporte"><i class="fas fa-eye"></i></button>';
                  }else if (  estado == "CANCELADO" ) {
                    return '<button class="verReporteButton btn btn-outline-info btn-xs" onclick="verReporteRequerimiento(\''+ data.requerimientoId +'\', \''+ estado + '\', \''+ data.areaNombre +'\', \''+ data.areaResponsable +'\', \''+ data.solicitante +'\', \''+ data.codigo +'\')" data-toggle="tooltip" title="Generar Reporte"><i class="fas fa-eye"></i></button>';

                 }

              }
          }
      ],
      'rowCallback': function (row, data, index)  {

                    if (data.estadoRequerimiento == 'NUEVO') {
                        $('td', row).css('background-color', '#85C5EF');
                    }
                    if (data.estadoRequerimiento == 'ENVIADO') {
                        $('td', row).css('background-color', '#86CFDA');
                    }
                    if (data.estadoRequerimiento == 'REVISADO') {
                      $('td', row).css('background-color', '#FCF8E3');
                    }
                    if (data.estadoRequerimiento == 'RECHAZADO') {
                        $('td', row).css('background-color', '#F2DEDE');
                    }
                    if (data.estadoRequerimiento == 'AUTORIZADO') {
                      $('td', row).css('background-color', '#CCBCEA');
                    }
                    if (data.estadoRequerimiento == 'PENDIENTE') {
                      $('td', row).css('background-color', '#FEBD87');
                    }
                    if (data.estadoRequerimiento == 'CANCELADO') {
                      $('td', row).css('background-color', '#E25563');
                    }
                    if (data.estadoRequerimiento == 'PAGADO') {
                        $('td', row).css('background-color', '#CDD1D3');
                    }
                    if (data.estadoRequerimiento == 'FINALIZADO') {
                        $('td', row).css('background-color', '#DFF0D8');
                    }
       }
  });


}//


$("#agregarReq").click(function() {
    window.location.href = contextPath + 'requerimientos/nuevo';
});

function editarRequerimiento(id, solicitante, estado, codigo){
    sessionStorage.setItem("req.Solicitante", solicitante );
    sessionStorage.setItem("req.DescEstado", estado );
    sessionStorage.setItem("req.Codigo", codigo );
    window.location.href = contextPath + 'requerimientos/edit/' + id;
}

function verRequerimiento(id, solicitante, codigo){
    sessionStorage.setItem("req.Solicitante", solicitante );
    sessionStorage.setItem("req.Codigo", codigo );
    window.location.href = contextPath + 'requerimientos/edit/' + id;
}

function verReporteRequerimiento(id, estado, area, responsableArea, solicitante, codReq) {
    console.log("verReporteRequerimiento");
    var url = contextPath + 'reportes/ver/' + id + '?estado=' + estado + '&area=' + area + '&responsableArea=' + responsableArea + '&solicitante=' + solicitante + '&codReq=' + codReq;
    window.open(url);
}

function eliminarRequerimiento(id) {
    console.log("eliminar requerimientoId:" + id);
    swal({
        title: "Eliminar",
        text: '¿Est\u00E1 seguro de eliminar el Requerimiento?',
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
                    url : contextPath + 'requerimientos/eliminar/' + id ,
                    success : function(response) {
                        if (response.status == 'SUCCESS') {
                            swal({
                                title : "&Eacute;xito",
                                text: 'Requerimiento eliminado',
                                type : "success",
                                timer : 3000,
                                confirmButtonText : "Aceptar"
                            }).catch(swal.noop);
                            $("#reqFiltrosForm #btnBuscar").click();
                        } else if (response.status == 'ERROR') {
                            swal({
                                title : "Error",
                                text: 'Error al eliminar Requerimiento:' + response.message,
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