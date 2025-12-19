package org.mmm.prestamos.web.util;

import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.web.client.RestTemplate;

import java.util.Arrays;

public class RestTemplateUtil {
    static RestTemplate restTemplate = new RestTemplate();

    public static <T> T callGetForObject(String url, Class<T> cl){
        return (T) restTemplate.getForObject(url, cl);
    }

    public static <T> T callPostForObject(String url, Object request, Class<T> cl){
        RestTemplate template = new RestTemplate();
        template.setMessageConverters(Arrays.asList(new MappingJackson2HttpMessageConverter()));
        return (T) template.postForObject(url, request,cl);
    }

    public static void callPostForObjectVoid(String url, Object request){
        RestTemplate template = new RestTemplate();
        template.setMessageConverters(Arrays.asList(new MappingJackson2HttpMessageConverter()));
        template.postForObject(url, request, Void.class);
    }
}
