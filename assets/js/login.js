/**
 * LOGIN JS - VERSIÓN FINAL MONITOREO
 * Corrige el error de la tecla Enter y usa rutas relativas.
 */

// Dejalo vacío. El navegador usará automáticamente 'https://monitoreo.rutabit.com.ar'
const API_BASE_URL = '';

async function handleLogin(event) {
    // Si viene de un click o enter, evitamos que recargue la página
    if (event) event.preventDefault();

    const emailInput = document.getElementById('email');
    const passInput = document.getElementById('password');
    const btnLogin = document.getElementById('btnLogin');
    const btnText = document.getElementById('btnText');
    const btnSpinner = document.getElementById('btnSpinner');
    const errorMsg = document.getElementById('errorMessage');

    // 1. Limpieza visual
    if (errorMsg) errorMsg.classList.add('d-none');
    emailInput.classList.remove('border-danger');
    passInput.classList.remove('border-danger');

    const email = emailInput.value.trim();
    const password = passInput.value;

    if (!email || !password) {
        alert("Por favor completá usuario y contraseña");
        return;
    }

    // 2. Modo Cargando
    if (btnLogin) btnLogin.disabled = true;
    if (btnText) btnText.innerText = "VERIFICANDO...";
    if (btnSpinner) btnSpinner.classList.remove('d-none');

    try {
        console.log("Intentando login en:", window.location.origin + '/api/session');

        // 3. Petición al servidor (Nginx -> Traccar)
        const response = await fetch('/api/session', {
            method: 'POST',
            // ESTA ES LA LÍNEA MÁGICA QUE FALTABA:
            credentials: 'include',
            body: new URLSearchParams({
                'email': email,
                'password': password
            })
        });

        if (response.ok) {
            console.log("Login OK. Redirigiendo...");
            // Éxito: Vamos al mapa
            window.location.href = '/';
        } else {
            console.log("Error Login:", response.status);
            if (response.status === 401) {
                throw new Error("Credenciales inválidas");
            } else {
                throw new Error("Error de conexión");
            }
        }

    } catch (error) {
        console.error(error);
        if (errorMsg) {
            errorMsg.querySelector('span').innerText = "Usuario o contraseña incorrectos.";
            errorMsg.classList.remove('d-none');
        }
        emailInput.classList.add('border-danger');
        passInput.classList.add('border-danger');

    } finally {
        // 4. Restaurar botones
        if (btnLogin) btnLogin.disabled = false;
        if (btnText) btnText.innerText = "INGRESAR";
        if (btnSpinner) btnSpinner.classList.add('d-none');
    }
}

// Vinculación de eventos (Se ejecuta al cargar la página)
document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('btnLogin');
    const passInput = document.getElementById('password');

    // Opción 1: Clic en el botón
    if (btn) {
        btn.addEventListener('click', handleLogin);
    }

    // Opción 2: Tecla ENTER en el campo de contraseña
    if (passInput) {
        passInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault(); // ¡CLAVE! Evita que el form recargue la página
                handleLogin(e);
            }
        });
    }
});