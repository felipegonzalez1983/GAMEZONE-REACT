import {
  describe,
  it,
  expect,
  vi,
  beforeEach
} from "vitest";

import {
  render,
  screen,
  fireEvent,
  waitFor,
  act
} from "@testing-library/react";

import { MemoryRouter } from "react-router-dom";

import Login from "../src/pages/Login";

// Funciones simuladas
const mocks = vi.hoisted(() => ({
  iniciarSesion: vi.fn(),
  iniciarSesionAPI: vi.fn(),
  navigate: vi.fn()
}));

// Simular contexto de usuario
vi.mock("../src/context/UsuarioContext", () => ({
  useUsuario: () => ({
    iniciarSesion: mocks.iniciarSesion
  })
}));

// Simular servicio de autenticación
vi.mock("../src/services/authService", () => ({
  iniciarSesionAPI: mocks.iniciarSesionAPI
}));

// Simular navegación
vi.mock("react-router-dom", async (importOriginal) => {

  const original = await importOriginal();

  return {
    ...original,
    useNavigate: () => mocks.navigate
  };

});

// Datos simulados del administrador
const administrador = {
  email: "admin@gamezone.cl",
  nombre: "Administrador",
  apellido: "GameZone",
  rol: "admin",
  token: "token-simulado-admin"
};

// Datos simulados del cliente
const cliente = {
  email: "cliente@gamezone.cl",
  nombre: "Cliente Prueba",
  apellido: "GameZone",
  rol: "cliente",
  token: "token-simulado-cliente"
};

// Mostrar componente Login
function mostrarLogin() {

  return render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );

}

// Completar formulario
function llenarFormulario(correo, contrasena) {

  fireEvent.change(
    screen.getByLabelText("Correo electrónico"),
    {
      target: { value: correo }
    }
  );

  fireEvent.change(
    screen.getByLabelText("Contraseña"),
    {
      target: { value: contrasena }
    }
  );

}

// Enviar formulario
function enviarFormulario() {

  fireEvent.click(
    screen.getByRole("button", {
      name: "Ingresar"
    })
  );

}

describe("Pruebas del Login GameZone", () => {

  beforeEach(() => {

    localStorage.clear();
    sessionStorage.clear();
    vi.resetAllMocks();

  });

  // PRUEBA 1
  it("muestra los campos del formulario", () => {

    mostrarLogin();

    expect(
      screen.getByLabelText("Correo electrónico")
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText("Contraseña")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Ingresar"
      })
    ).toBeInTheDocument();

  });

  // PRUEBA 2
  it("permite escribir correo y contraseña", () => {

    mostrarLogin();

    llenarFormulario(
      "cliente@gamezone.cl",
      "clavePrueba123"
    );

    expect(
      screen.getByLabelText("Correo electrónico")
    ).toHaveValue("cliente@gamezone.cl");

    expect(
      screen.getByLabelText("Contraseña")
    ).toHaveValue("clavePrueba123");

  });

  // PRUEBA 3
  it("rechaza un correo incorrecto", () => {

    mostrarLogin();

    llenarFormulario(
      "correo-invalido",
      "clavePrueba123"
    );

    enviarFormulario();

    expect(
      screen.getByText(
        "Ingresa un correo electrónico válido."
      )
    ).toBeInTheDocument();

    expect(
      mocks.iniciarSesionAPI
    ).not.toHaveBeenCalled();

  });

  // PRUEBA 4
  it("rechaza una contraseña vacía", () => {

    mostrarLogin();

    llenarFormulario(
      "cliente@gamezone.cl",
      ""
    );

    enviarFormulario();

    expect(
      screen.getByText(
        "Debes ingresar tu contraseña."
      )
    ).toBeInTheDocument();

    expect(
      mocks.iniciarSesionAPI
    ).not.toHaveBeenCalled();

  });

  // PRUEBA 5
  it("muestra error cuando las credenciales son incorrectas", async () => {

    mocks.iniciarSesionAPI.mockRejectedValue({
      response: {
        status: 401
      }
    });

    mostrarLogin();

    llenarFormulario(
      "cliente@gamezone.cl",
      "claveIncorrecta"
    );

    enviarFormulario();

    expect(
      await screen.findByText(
        "Correo o contraseña incorrectos."
      )
    ).toBeInTheDocument();

    expect(
      mocks.iniciarSesion
    ).not.toHaveBeenCalled();

    expect(
      mocks.navigate
    ).not.toHaveBeenCalled();

  });

  // PRUEBA 6
  it("permite ingresar al administrador", async () => {

    mocks.iniciarSesionAPI.mockResolvedValue(
      administrador
    );

    mostrarLogin();

    llenarFormulario(
      "admin@gamezone.cl",
      "clavePruebaAdmin123"
    );

    enviarFormulario();

    await waitFor(() => {

      expect(
        mocks.iniciarSesionAPI
      ).toHaveBeenCalledWith(
        "admin@gamezone.cl",
        "clavePruebaAdmin123"
      );

      expect(
        mocks.iniciarSesion
      ).toHaveBeenCalledWith(administrador);

      expect(
        mocks.navigate
      ).toHaveBeenCalledWith(
        "/admin",
        { replace: true }
      );

    });

  });

  // PRUEBA 7
  it("permite ingresar a un cliente registrado", async () => {

    mocks.iniciarSesionAPI.mockResolvedValue(
      cliente
    );

    mostrarLogin();

    llenarFormulario(
      "cliente@gamezone.cl",
      "clavePrueba123"
    );

    enviarFormulario();

    await waitFor(() => {

      expect(
        mocks.iniciarSesionAPI
      ).toHaveBeenCalledWith(
        "cliente@gamezone.cl",
        "clavePrueba123"
      );

      expect(
        mocks.iniciarSesion
      ).toHaveBeenCalledWith(cliente);

      expect(
        mocks.navigate
      ).toHaveBeenCalledWith(
        "/",
        { replace: true }
      );

    });

  });

  // PRUEBA 8
  it("muestra error cuando el servidor no está disponible", async () => {

    mocks.iniciarSesionAPI.mockRejectedValue(
      new Error("Network Error")
    );

    mostrarLogin();

    llenarFormulario(
      "cliente@gamezone.cl",
      "clavePrueba123"
    );

    enviarFormulario();

    expect(
      await screen.findByText(
        "No se pudo conectar con el servidor."
      )
    ).toBeInTheDocument();

    expect(
      mocks.iniciarSesion
    ).not.toHaveBeenCalled();

    expect(
      mocks.navigate
    ).not.toHaveBeenCalled();

  });

  // PRUEBA 9
  it("muestra error ante una respuesta HTTP 500", async () => {

    mocks.iniciarSesionAPI.mockRejectedValue({
      response: {
        status: 500
      }
    });

    mostrarLogin();

    llenarFormulario(
      "cliente@gamezone.cl",
      "clavePrueba123"
    );

    enviarFormulario();

    expect(
      await screen.findByText(
        "No fue posible iniciar sesión."
      )
    ).toBeInTheDocument();

    expect(
      mocks.iniciarSesion
    ).not.toHaveBeenCalled();

  });

  // PRUEBA 10
  it("deshabilita el formulario mientras inicia sesión", async () => {

    let resolver;

    mocks.iniciarSesionAPI.mockImplementation(
      () => new Promise((resolve) => {
        resolver = resolve;
      })
    );

    mostrarLogin();

    llenarFormulario(
      "cliente@gamezone.cl",
      "clavePrueba123"
    );

    enviarFormulario();

    expect(
      screen.getByRole("button", {
        name: "Iniciando sesión..."
      })
    ).toBeDisabled();

    expect(
      screen.getByLabelText("Correo electrónico")
    ).toBeDisabled();

    expect(
      screen.getByLabelText("Contraseña")
    ).toBeDisabled();

    await act(async () => {
      resolver(cliente);
    });

    expect(
      screen.getByRole("button", {
        name: "Ingresar"
      })
    ).toBeEnabled();

  });

  // PRUEBA 11
  it("normaliza el correo antes de enviarlo a la API", async () => {

    mocks.iniciarSesionAPI.mockResolvedValue(
      cliente
    );

    mostrarLogin();

    llenarFormulario(
      "  CLIENTE@GAMEZONE.CL  ",
      "clavePrueba123"
    );

    enviarFormulario();

    await waitFor(() => {

      expect(
        mocks.iniciarSesionAPI
      ).toHaveBeenCalledWith(
        "cliente@gamezone.cl",
        "clavePrueba123"
      );

      expect(
        mocks.navigate
      ).toHaveBeenCalledWith(
        "/",
        { replace: true }
      );

    });

  });

});