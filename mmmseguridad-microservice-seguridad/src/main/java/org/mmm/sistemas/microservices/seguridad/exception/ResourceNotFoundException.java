package org.mmm.sistemas.microservices.seguridad.exception;

public class ResourceNotFoundException  extends Exception{
    
    private static final long serialVersionUID = 1L;

	public ResourceNotFoundException(String message){
		super(message);
    }
}
