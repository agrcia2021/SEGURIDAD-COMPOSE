package org.mmm.sistemas.microservices.seguridad.exception;

public class BlockedUserException extends Exception {
    
    private static final long serialVersionUID = 1L;

	public BlockedUserException(String message){
		super(message);
    }
}
