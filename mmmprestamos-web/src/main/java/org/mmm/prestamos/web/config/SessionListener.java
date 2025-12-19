package org.mmm.prestamos.web.config;


import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import javax.servlet.http.HttpSessionEvent;
import javax.servlet.http.HttpSessionListener;

@Component
@Slf4j
public class SessionListener implements HttpSessionListener {

    @Override
    public void sessionCreated(HttpSessionEvent event) {
        log.info("🟢 Sesion creada con ID: " + event.getSession().getId());
    }

    @Override
    public void sessionDestroyed(HttpSessionEvent event) {
        log.info("🟢 Sesion destruida con ID: " + event.getSession().getId());
        event.getSession().setAttribute("expired", true); // Marcar sesión como expirada
    }

}
