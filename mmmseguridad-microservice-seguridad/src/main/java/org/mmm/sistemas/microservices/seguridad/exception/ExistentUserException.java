package org.mmm.sistemas.microservices.seguridad.exception;

public class ExistentUserException extends Exception {

    private static final long serialVersionUID = 1L;

    public ExistentUserException(String message){
        super(message);
    }

}
