package org.mmm.prestamos.web.util;



import java.util.HashMap;
import java.util.Map;

public class DataTableUtil {

//    public static Map<String, Object> getResponseMap(Map<String, String> params, Resultado<?> resultado) {
//        Map<String, Object> responseMap = new HashMap<>();
//        responseMap.put("draw", params.get("draw"));
//        responseMap.put("recordsTotal", resultado.getRows());
//        responseMap.put("recordsFiltered", resultado.getRows());
//        responseMap.put("data", resultado.getData());
//        return responseMap;
//    }

    public static Integer obtenerNumPage(int start, int numRegsPorPagina) {
        Integer res;
        if(start == 0){
            res = 0;
        }else {
            res = start / numRegsPorPagina;
        }
        return res;
    }

}
