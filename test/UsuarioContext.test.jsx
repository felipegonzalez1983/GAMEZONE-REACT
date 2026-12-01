import {
  describe,
  it,
  expect,
  beforeEach
} from "vitest";

import {
  render,
  screen,
  fireEvent,
  renderHook,
  act
} from "@testing-library/react";

import {
  UsuarioProvider,
  useUsuario
} from "../src/context/UsuarioContext";

// Generar un JWT simulado exclusivamente para pruebas
function crearToken(expirado = false) {

  const header = btoa(
    JSON.stringify({
      alg: "HS256",
      typ: "JWT"
    })
  );

  const payload = btoa(
    JSON.stringify({
      exp: Math.floor(Date.now() / 1000) +
        (expirado ? -3600 : 3600)
    })
  );

  return `${header}.${payload}.firmaSimulada`;
}

// Datos simulados del backend
function crearCliente() {
  return {
    email: "cliente@gamezone.cl",
    nombre: "Cliente Prueba",
    apellido: "GameZone",
    rol: "cliente",
    token: crearToken()
  };
}

function crearAdministrador() {
  return {
    email: "admin@gamezone.cl",
    nombre: "Administrador",
    apellido: "GameZone",
    rol: "admin",
    token: crearToken()
  };
}

// Componente auxiliar
function UsuarioPrueba() {

  const {
    usuario,
    iniciarSesion,
    cerrarSesion
  } = useUsuario();

  return (
    <div>

      <p data-testid="nombre">
        {usuario?.nombre || "Sin usuario"}
      </p>

      <p data-testid="correo">
        {usuario?.correo || "Sin correo"}
      </p>

      <p data-testid="rol">
        {usuario?.rol || "Sin rol"}
      </p>

      <button
        onClick={() => iniciarSesion(crearCliente())}
      >
        Iniciar sesión
      </button>

      <button
        onClick={() => iniciarSesion(crearAdministrador())}
      >
        Ingresar administrador
      </button>

      <button onClick={cerrarSesion}>
        Cerrar sesión
      </button>

    </div>
  );
}

function mostrarUsuario() {

  return render(
    <UsuarioProvider>
      <UsuarioPrueba />
    </UsuarioProvider>
  );

}

describe("Pruebas de UsuarioContext GameZone", () => {

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  // PRUEBA 1
  it("inicia sin usuario", () => {

    mostrarUsuario();

    expect(
      screen.getByTestId("nombre")
    ).toHaveTextContent("Sin usuario");

  });

  // PRUEBA 2
  it("permite iniciar sesión con JWT", () => {

    mostrarUsuario();

    fireEvent.click(
      screen.getByText("Iniciar sesión")
    );

    expect(
      screen.getByTestId("nombre")
    ).toHaveTextContent("Cliente Prueba");

    expect(
      screen.getByTestId("rol")
    ).toHaveTextContent("Cliente");

  });

  // PRUEBA 3
  it("guarda usuario y token en sessionStorage", () => {

    mostrarUsuario();

    fireEvent.click(
      screen.getByText("Iniciar sesión")
    );

    const usuario = JSON.parse(
      sessionStorage.getItem("usuarioGameZone")
    );

    expect(usuario.correo)
      .toBe("cliente@gamezone.cl");

    expect(usuario.rol)
      .toBe("Cliente");

    expect(
      sessionStorage.getItem("token")
    ).toBeTruthy();

  });

  // PRUEBA 4
  it("reconoce al administrador", () => {

    mostrarUsuario();

    fireEvent.click(
      screen.getByText("Ingresar administrador")
    );

    expect(
      screen.getByTestId("rol")
    ).toHaveTextContent("Administrador");

  });

  // PRUEBA 5
  it("permite cerrar sesión", () => {

    mostrarUsuario();

    fireEvent.click(
      screen.getByText("Iniciar sesión")
    );

    expect(
      screen.getByTestId("nombre")
    ).toHaveTextContent("Cliente Prueba");

    fireEvent.click(
      screen.getByText("Cerrar sesión")
    );

    expect(
      screen.getByTestId("nombre")
    ).toHaveTextContent("Sin usuario");

  });

  // PRUEBA 6
  it("elimina los datos al cerrar sesión", () => {

    mostrarUsuario();

    fireEvent.click(
      screen.getByText("Iniciar sesión")
    );

    expect(
      sessionStorage.getItem("token")
    ).not.toBeNull();

    fireEvent.click(
      screen.getByText("Cerrar sesión")
    );

    expect(
      sessionStorage.getItem("token")
    ).toBeNull();

    expect(
      sessionStorage.getItem("usuarioGameZone")
    ).toBeNull();

    expect(
      localStorage.getItem("usuarioGameZone")
    ).toBeNull();

    expect(
      localStorage.getItem("rolGameZone")
    ).toBeNull();

  });

  // PRUEBA 7
  it("recupera una sesión guardada", () => {

    const vista = mostrarUsuario();

    fireEvent.click(
      screen.getByText("Iniciar sesión")
    );

    vista.unmount();

    mostrarUsuario();

    expect(
      screen.getByTestId("nombre")
    ).toHaveTextContent("Cliente Prueba");

    expect(
      screen.getByTestId("rol")
    ).toHaveTextContent("Cliente");

  });

  // PRUEBA 8
  it("elimina una sesión con token expirado", () => {

    sessionStorage.setItem(
      "token",
      crearToken(true)
    );

    sessionStorage.setItem(
      "usuarioGameZone",
      JSON.stringify({
        correo: "cliente@gamezone.cl",
        nombre: "Cliente Prueba",
        rol: "Cliente"
      })
    );

    mostrarUsuario();

    expect(
      screen.getByTestId("nombre")
    ).toHaveTextContent("Sin usuario");

    expect(
      sessionStorage.getItem("token")
    ).toBeNull();

    expect(
      sessionStorage.getItem("usuarioGameZone")
    ).toBeNull();

  });

  // PRUEBA 9
  it("rechaza iniciar sesión sin token", () => {

    const { result } = renderHook(
      () => useUsuario(),
      { wrapper: UsuarioProvider }
    );

    expect(() => {

      act(() => {

        result.current.iniciarSesion({
          email: "cliente@gamezone.cl",
          nombre: "Cliente Prueba",
          rol: "cliente"
        });

      });

    }).toThrow("No se recibió un token válido");

    expect(result.current.usuario).toBeNull();

  });

  // PRUEBA 10
  it("rechaza iniciar sesión con token expirado", () => {

    const { result } = renderHook(
      () => useUsuario(),
      { wrapper: UsuarioProvider }
    );

    expect(() => {

      act(() => {

        result.current.iniciarSesion({
          ...crearCliente(),
          token: crearToken(true)
        });

      });

    }).toThrow("No se recibió un token válido");

    expect(result.current.usuario).toBeNull();

  });

});