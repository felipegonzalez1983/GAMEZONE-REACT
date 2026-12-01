import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach
} from "vitest";

import {
  render,
  screen,
  fireEvent
} from "@testing-library/react";

import { MemoryRouter } from "react-router-dom";
import Admin from "../src/pages/Admin";

// Datos y funciones simuladas
const mocks = vi.hoisted(() => ({
  usuario: null,
  productos: [],
  cargando: false,
  errorAPI: null,
  agregarProducto: vi.fn(),
  editarProducto: vi.fn(),
  eliminarProducto: vi.fn()
}));

// Simular contexto de usuario
vi.mock("../src/context/UsuarioContext", () => ({
  useUsuario: () => ({
    usuario: mocks.usuario
  })
}));

// Simular contexto de productos
vi.mock("../src/context/ProductosContext", () => ({
  useProductos: () => ({
    productos: mocks.productos,
    cargando: mocks.cargando,
    errorAPI: mocks.errorAPI,
    agregarProducto: mocks.agregarProducto,
    editarProducto: mocks.editarProducto,
    eliminarProducto: mocks.eliminarProducto
  })
}));

// Mostrar panel de administración
function mostrarAdmin() {

  return render(
    <MemoryRouter>
      <Admin />
    </MemoryRouter>
  );

}

// Usuario administrador simulado
function usarAdministrador() {

  mocks.usuario = {
    nombre: "Administrador",
    correo: "admin@gamezone.cl",
    rol: "Administrador"
  };

}

// Abrir formulario
function abrirFormulario() {

  fireEvent.click(
    screen.getByRole("button", {
      name: "+ Agregar producto"
    })
  );

}

// Guardar formulario
function guardarFormulario() {

  fireEvent.click(
    screen.getByRole("button", {
      name: "Agregar producto",
      exact: true
    })
  );

}

// Completar formulario
function completarProducto() {

  const datos = {
    Nombre: "Control Gamer Pro",
    Categoría: "Accesorios",
    Plataforma: "PC",
    Precio: "20000",
    Stock: "15",
    Imagen: "/control-pro.jpg",
    Descripción: "Control gamer para PC"
  };

  Object.entries(datos).forEach(([campo, valor]) => {

    fireEvent.change(
      screen.getByLabelText(campo),
      {
        target: { value: valor }
      }
    );

  });

}

describe("Pruebas del panel de administración GameZone", () => {

  beforeEach(() => {

    vi.resetAllMocks();

    mocks.usuario = null;
    mocks.cargando = false;
    mocks.errorAPI = null;

    mocks.productos = [
      {
        id: "producto-001",
        nombre: "Control Gamer",
        categoria: "Accesorios",
        plataforma: "PC",
        precio: 15000,
        stock: 10,
        imagen: "/control.jpg",
        descripcion: "Control para videojuegos",
        activo: true
      }
    ];

    mocks.agregarProducto.mockResolvedValue({
      id: "producto-002"
    });

    mocks.editarProducto.mockResolvedValue({
      id: "producto-001"
    });

    mocks.eliminarProducto.mockResolvedValue(true);

    vi.stubGlobal("confirm", vi.fn());

  });

  afterEach(() => {

    vi.unstubAllGlobals();

  });

  // PRUEBA 1
  it("solicita iniciar sesión si no hay usuario", () => {

    mostrarAdmin();

    expect(
      screen.getByText(
        /Debes iniciar sesión como administrador/
      )
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "+ Agregar producto"
      })
    ).not.toBeInTheDocument();

  });

  // PRUEBA 2
  it("rechaza el acceso de un cliente", () => {

    mocks.usuario = {
      nombre: "Cliente",
      rol: "Cliente"
    };

    mostrarAdmin();

    expect(
      screen.getByText("Acceso denegado")
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "+ Agregar producto"
      })
    ).not.toBeInTheDocument();

  });

  // PRUEBA 3
  it("permite ver el panel al administrador", () => {

    usarAdministrador();
    mostrarAdmin();

    expect(
      screen.getByRole("heading", {
        name: "Panel de administración"
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "Gestión de productos de Game Zone."
      )
    ).toBeInTheDocument();

    expect(
      screen.getByText("Control Gamer")
    ).toBeInTheDocument();

  });

  // PRUEBA 4
  it("abre el formulario para agregar productos", () => {

    usarAdministrador();
    mostrarAdmin();

    abrirFormulario();

    expect(
      screen.getByRole("heading", {
        name: "Agregar producto"
      })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText("Nombre")
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText("Precio")
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText("Stock")
    ).toBeInTheDocument();

  });

  // PRUEBA 5
  it("rechaza un producto sin nombre", () => {

    usarAdministrador();
    mostrarAdmin();

    abrirFormulario();
    completarProducto();

    fireEvent.change(
      screen.getByLabelText("Nombre"),
      {
        target: { value: "" }
      }
    );

    guardarFormulario();

    expect(
      mocks.agregarProducto
    ).not.toHaveBeenCalled();

    expect(
      screen.getByLabelText("Nombre")
    ).toHaveValue("");

    expect(
      screen.getByRole("heading", {
        name: "Agregar producto"
      })
    ).toBeInTheDocument();

  });

  // PRUEBA 6
  it("rechaza un precio inválido", () => {

    usarAdministrador();
    mostrarAdmin();

    abrirFormulario();
    completarProducto();

    fireEvent.change(
      screen.getByLabelText("Precio"),
      {
        target: { value: "0" }
      }
    );

    guardarFormulario();

    expect(
      mocks.agregarProducto
    ).not.toHaveBeenCalled();

    expect(
      screen.getByLabelText("Precio")
    ).toHaveValue(0);

  });

  // PRUEBA 7
  it("permite agregar un producto correcto", async () => {

    usarAdministrador();
    mostrarAdmin();

    abrirFormulario();
    completarProducto();
    guardarFormulario();

    expect(
      mocks.agregarProducto
    ).toHaveBeenCalledWith({
      nombre: "Control Gamer Pro",
      categoria: "Accesorios",
      plataforma: "PC",
      precio: 20000,
      stock: 15,
      imagen: "/control-pro.jpg",
      descripcion: "Control gamer para PC"
    });

    expect(
      await screen.findByText(
        "Producto agregado correctamente."
      )
    ).toBeInTheDocument();

  });

  // PRUEBA 8
  it("permite editar un producto", async () => {

    usarAdministrador();
    mostrarAdmin();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Editar"
      })
    );

    fireEvent.change(
      screen.getByLabelText("Nombre"),
      {
        target: {
          value: "Control Gamer Editado"
        }
      }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Guardar cambios"
      })
    );

    expect(
      mocks.editarProducto
    ).toHaveBeenCalledWith(
      "producto-001",
      expect.objectContaining({
        nombre: "Control Gamer Editado",
        precio: 15000,
        stock: 10
      })
    );

    expect(
      await screen.findByText(
        "Producto actualizado correctamente."
      )
    ).toBeInTheDocument();

  });

  // PRUEBA 9
  it("elimina un producto cuando confirma", async () => {

    usarAdministrador();
    mostrarAdmin();

    window.confirm.mockReturnValue(true);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Eliminar"
      })
    );

    expect(
      mocks.eliminarProducto
    ).toHaveBeenCalledWith("producto-001");

    expect(
      await screen.findByText(
        "Producto eliminado correctamente."
      )
    ).toBeInTheDocument();

  });

  // PRUEBA 10
  it("no elimina un producto si cancela", () => {

    usarAdministrador();
    mostrarAdmin();

    window.confirm.mockReturnValue(false);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Eliminar"
      })
    );

    expect(
      window.confirm
    ).toHaveBeenCalled();

    expect(
      mocks.eliminarProducto
    ).not.toHaveBeenCalled();

  });

});