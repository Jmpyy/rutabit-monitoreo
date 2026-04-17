import React from 'react';
import './LoginPage.css';

const LoginLayout = ({ children }) => {
  return (
    <div className="login-page-wrapper">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5 col-lg-4">
            <div className="glass-card p-4 p-md-5 rounded-3 text-center position-relative overflow-hidden shadow-lg">

              {/* Animación de Escáner */}
              <div className="scanner-line"></div>

              {/* Decoración Fondo Difuso */}
              <div className="position-absolute top-50 start-50 translate-middle bg-accent opacity-05 rounded-circle"
                style={{ width: '150px', height: '150px', filter: 'blur(50px)', zIndex: -1 }}></div>

              {children}

            </div>

            <div className="text-center mt-4">
              <a href="https://rutabit.com.ar" className="text-white-50 small text-decoration-none hover-accent transition-all">
                <i className="bi bi-arrow-left me-1"></i> Volver al sitio principal
              </a>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginLayout;
