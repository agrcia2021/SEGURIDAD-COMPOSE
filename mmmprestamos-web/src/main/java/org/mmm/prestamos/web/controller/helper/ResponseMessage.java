package org.mmm.prestamos.web.controller.helper;

public class ResponseMessage {
	
	private String status;
	private String message;
	private Object data;
	
	public ResponseMessage() {
	}

	public ResponseMessage(String status, Object data) {
		this.status = status;
		this.data = data;
	}
	
	public ResponseMessage(String status, String message, Object data) {
		this.status = status;
		this.message = message;
		this.data = data;
	}
	
	public ResponseMessage(String status, String message) {
		this.status = status;
		this.message = message;
	}

	public String getStatus() {
		return status;
	}
	
	public void setStatus(String status) {
		this.status = status;
	}

	public Object getData() {
		return data;
	}

	public void setData(Object data) {
		this.data = data;
	}

	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}

	@Override
	public String toString() {
		return "ResponseMessage [status=" + status + ", message=" + message + ", data=" + data + "]";
	}

}
