package org.mmm.prestamos.web.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Prestamo {
    private Integer prestamoId;
    private String nombreZona;
    private String nombreCongregacion;
    private String nombrePastorResponsable;
    private Double montoPrestamoEnSoles;
    private Integer cuotasPagadas;
    private String estadoPrestamo;
    private String tipoDeCliente;
}