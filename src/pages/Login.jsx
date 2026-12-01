import { useState } from "react";

import {
  NavLink,
  useNavigate
} from "react-router-dom";

import {
  useUsuario
} from "../context/UsuarioContext";

import {
  iniciarSesionAPI
} from "../services/authService";


function Login() {

  const navigate = useNavigate();

  const { iniciarSesion } = useUsuario();

  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);


  async function manejarSubmit(evento) {

    evento.preventDefault();

    if (cargando) {
      return;
    }

    const nuevosErrores = {};

    const correoLimpio =
      correo.trim().toLowerCase();


    // VALIDAR CORREO

    const formatoCorreo =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatoCorreo.test(correoLimpio)) {

      nuevosErrores.correo =
        "Ingresa un correo electrónico válido.";

    }


    // VALIDAR CONTRASEÑA

    if (!contrasena) {

      nuevosErrores.contrasena =
        "Debes ingresar tu contraseña.";

    }


    // COMPROBAR ERRORES

    if (Object.keys(nuevosErrores).length > 0) {

      setErrores(nuevosErrores);

      return;

    }


    setCargando(true);
    setErrores({});


    try {

      // AUTENTICACIÓN CON EL BACKEND

      const datosUsuario =
        await iniciarSesionAPI(
          correoLimpio,
          contrasena
        );


      // GUARDAR USUARIO Y TOKEN JWT

      iniciarSesion(datosUsuario);


      // REDIRECCIÓN SEGÚN EL ROL

      if (datosUsuario.rol === "admin") {

        navigate("/admin", {
          replace: true
        });

      } else {

        navigate("/", {
          replace: true
        });

      }


    } catch (error) {

      const estado =
        error.response?.status;

      if (estado === 401) {

        setErrores({
          general:
            "Correo o contraseña incorrectos."
        });

      } else if (!error.response) {

        setErrores({
          general:
            "No se pudo conectar con el servidor."
        });

      } else {

        setErrores({
          general:
            "No fue posible iniciar sesión."
        });

      }

    } finally {

      setCargando(false);

    }

  }


  return (

    <main className="container py-5">

      <div className="row justify-content-center">

        <div className="col-md-6">

          <h1 className="text-center mb-4">
            Iniciar sesión
          </h1>

          <form
            onSubmit={manejarSubmit}
            noValidate
          >

            {/* CORREO */}

            <div className="mb-3">

              <label
                htmlFor="correo-login"
                className="form-label"
              >
                Correo electrónico
              </label>

              <input
                type="email"
                id="correo-login"
                className="form-control"
                maxLength="100"
                autoComplete="username"
                value={correo}
                disabled={cargando}
                onChange={(evento) => {

                  setCorreo(evento.target.value);
                  setErrores({});

                }}
              />

              <small className="text-danger">
                {errores.correo}
              </small>

            </div>


            {/* CONTRASEÑA */}

            <div className="mb-3">

              <label
                htmlFor="contrasena-login"
                className="form-label"
              >
                Contraseña
              </label>

              <input
                type="password"
                id="contrasena-login"
                className="form-control"
                autoComplete="current-password"
                value={contrasena}
                disabled={cargando}
                onChange={(evento) => {

                  setContrasena(evento.target.value);
                  setErrores({});

                }}
              />

              <small className="text-danger">
                {errores.contrasena}
              </small>

            </div>


            {/* MENSAJE DE ERROR */}

            {errores.general && (

              <div className="alert alert-danger">
                {errores.general}
              </div>

            )}


            {/* BOTÓN INGRESAR */}

            <button
              type="submit"
              className="btn btn-warning w-100"
              disabled={cargando}
            >

              {cargando
                ? "Iniciando sesión..."
                : "Ingresar"}

            </button>

          </form>


          {/* ENLACE DE REGISTRO */}

          <p className="text-center mt-3">

            ¿No tienes una cuenta?{" "}

            <NavLink to="/registro">
              Regístrate
            </NavLink>

          </p>

        </div>

      </div>

    </main>

  );

}


export default Login;