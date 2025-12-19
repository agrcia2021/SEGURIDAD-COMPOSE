var captchaValidado = false;
var captchaToken = null;
$(document).ready(function() {
    console.log("login page ready....");
    $('#div-message-alert').hide();
    loginFormSetting(); // Initialize the form validation settings
});

function onCaptchaSuccess(token) {
    captchaValidado = true;
    captchaToken = token;
}

function onCaptchaExpired() {
    captchaValidado = false;
    captchaToken = null;
}

//***********************************************************************************

function loginFormSetting() {
    // Initialize the Bootstrap Validator on the login form
    $('#loginForm').bootstrapValidator({
        feedbackIcons: {
            valid: 'glyphicon glyphicon-ok',
            invalid: 'glyphicon glyphicon-remove',
            validating: 'glyphicon glyphicon-refresh'
        },
        fields: {
            codigo: {
                validators: {
                    notEmpty: {
                        message: 'El campo Usuario es requerido'
                    }
                }
            },
            contrasena1: {
                validators: {
                    notEmpty: {
                        message: 'El campo Contraseña es requerido'
                    }
                }
            }
        }
    }).on('success.form.bv', function(e) {
        e.preventDefault();

        // ==============================
        // 1️ VALIDAR CAPTCHA
        // ==============================
        var captchaResponse = grecaptcha.getResponse();

        if (!captchaValidado || !captchaToken) {
            swal({
                title: "Validación requerida",
                text: "Por favor valide el captcha",
                type: "warning",
                confirmButtonText: "Aceptar"
            }).catch(swal.noop);
            $("#loginForm #btnIniciarSesion").prop("disabled", false);
            return;
        }


        // ==============================
        // 2️ CONTINUAR LOGIN
        // ==============================
        var $form = $(e.target);
        var bv = $form.data('bootstrapValidator');

        var codigo = $("#loginForm #codigo").val();
        var contrasena1 = $("#loginForm #contrasena1").val();

        var payload = {
            codigo: codigo,
            contrasena1: contrasena1,
            recaptchaToken: captchaResponse //  IMPORTANTE
        };

        const jsonPayload = JSON.stringify(payload);

        var contextPath = $("#contextPath").attr("href");
        var urlImg = contextPath + 'img/loading.gif';

        $.ajax({
            url: contextPath + 'login',
            data: jsonPayload,
            type: 'post',
            contentType: 'application/json',
            beforeSend: function() {
                $.blockUI({
                    message: '<h1><img src="' + urlImg + '" height="130px" width="20" /></h1>'
                });
            },
            success: function(response) {
                if (response.status === 'SUCCESS') {
                    window.location.href = contextPath + 'inicio';
                } else {
                    swal({
                        title: "ERROR EN INICIO DE SESIÓN",
                        text: response.message,
                        type: "error",
                        confirmButtonText: "Aceptar"
                    }).catch(swal.noop);

                    //  Resetear captcha si falla
                    grecaptcha.reset();
                    captchaValidado = false;
                    captchaToken = null;
                }
            },
            complete: function() {
                $.unblockUI();
            }
        });
    });
}

//**********************************************************************************