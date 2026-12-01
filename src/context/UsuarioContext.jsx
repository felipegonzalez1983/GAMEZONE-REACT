import {
  createContext,
  useContext,
  useState
} from "react";

const UsuarioContext = createContext();

const TOKEN_KEY = "token";
const USUARIO_KEY = "usuarioGameZone";


// Eliminar los datos de la sesión
function limpiarSesion() {

  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USUARIO_KEY);

  localStorage.removeItem("usuarioGameZone");
  localStorage.removeItem("nombreUsuarioGameZone");
  localStorage.removeItem("rolGameZone");

}


// Comprobar la expiración del JWT
function tokenVigente(token) {

  try {

    const payload = token.split(".")[1];

    const base64 = payload
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const datos = JSON.parse(atob(base64));

    return (
      typeof datos.exp === "number" &&
      datos.exp * 1000 > Date.now()
    );

  } catch {

    return false;

  }

}


// Recuperar la sesión al recargar
function recuperarSesion() {

  try {

    const token =
      sessionStorage.getItem(TOKEN_KEY);

    const datosUsuario =
      sessionStorage.getItem(USUARIO_KEY);

    if (
      !token ||
      !datosUsuario ||
      !tokenVigente(token)
    ) {

      limpiarSesion();

      return null;

    }

    return JSON.parse(datosUsuario);

  } catch {

    limpiarSesion();

    return null;

  }

}


export function UsuarioProvider({ children }) {

  const [usuario, setUsuario] =
    useState(recuperarSesion);


  function iniciarSesion(datosUsuario) {

    if (
      !datosUsuario.token ||
      !tokenVigente(datosUsuario.token)
    ) {

      throw new Error(
        "No se recibió un token válido"
      );

    }


    const usuarioAutenticado = {

      correo: datosUsuario.email,

      nombre: datosUsuario.nombre,

      apellido: datosUsuario.apellido,

      rol:
        datosUsuario.rol === "admin"
          ? "Administrador"
          : "Cliente"

    };


    limpiarSesion();


    sessionStorage.setItem(
      TOKEN_KEY,
      datosUsuario.token
    );


    sessionStorage.setItem(
      USUARIO_KEY,
      JSON.stringify(usuarioAutenticado)
    );


    setUsuario(usuarioAutenticado);

  }


  function cerrarSesion() {

    limpiarSesion();

    setUsuario(null);

  }


  return (

    <UsuarioContext.Provider
      value={{
        usuario,
        iniciarSesion,
        cerrarSesion
      }}
    >

      {children}

    </UsuarioContext.Provider>

  );

}


export function useUsuario() {

  return useContext(UsuarioContext);

}