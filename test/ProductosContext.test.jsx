import {
  describe,
  it,
  expect,
  vi,
  beforeEach
} from "vitest";

import {
  renderHook,
  waitFor,
  act
} from "@testing-library/react";

import {
  ProductosProvider,
  useProductos
} from "../src/context/ProductosContext";

// Simular los servicios de la API REST
const mocks = vi.hoisted(() => ({
  obtenerProductosAPI: vi.fn(),
  agregarProductoAPI: vi.fn(),
  editarProductoAPI: vi.fn(),
  eliminarProductoAPI: vi.fn()
}));

vi.mock("../src/services/productosService", () => ({
  obtenerProductosAPI: mocks.obtenerProductosAPI,
  agregarProductoAPI: mocks.agregarProductoAPI,
  editarProductoAPI: mocks.editarProductoAPI,
  eliminarProductoAPI: mocks.eliminarProductoAPI
}));

// Productos iniciales simulados
const productosIniciales = [
  {
    id: "producto-001",
    nombre: "Control Gamer",
    categoria: "Accesorios",
    plataforma: "PS5",
    precio: 15000,
    stock: 10,
    imagen: "/control.jpg",
    descripcion: "Control de prueba",
    activo: true
  },
  {
    id: "producto-002",
    nombre: "Teclado Gamer",
    categoria: "Accesorios",
    plataforma: "PC",
    precio: 25000,
    stock: 8,
    imagen: "/teclado.jpg",
    descripcion: "Teclado de prueba",
    activo: true
  }
];

// Producto para probar la creación
const productoNuevo = {
  nombre: "Producto de prueba",
  categoria: "Accesorios",
  plataforma: "PC",
  precio: 15000,
  stock: 10,
  imagen: "/teclado.jpg",
  descripcion: "Producto para testing",
  activo: true
};

// Función auxiliar para cargar el Context
async function cargarContexto() {

  const contexto = renderHook(
    () => useProductos(),
    { wrapper: ProductosProvider }
  );

  await waitFor(() => {

    expect(
      contexto.result.current.cargando
    ).toBe(false);

  });

  return contexto;

}

describe("Pruebas de ProductosContext GameZone", () => {

  beforeEach(() => {

    localStorage.clear();
    sessionStorage.clear();
    vi.resetAllMocks();

    mocks.obtenerProductosAPI.mockResolvedValue(
      productosIniciales.map(producto => ({
        ...producto
      }))
    );

  });

  // PRUEBA 1 - GET
  it("carga los productos desde la API REST", async () => {

    const { result } = await cargarContexto();

    expect(
      mocks.obtenerProductosAPI
    ).toHaveBeenCalledTimes(1);

    expect(
      result.current.productos
    ).toEqual(productosIniciales);

    expect(
      result.current.productos
    ).toHaveLength(2);

    expect(
      result.current.errorAPI
    ).toBeNull();

  });

  // PRUEBA 2 - POST
  it("agrega un producto nuevo mediante la API", async () => {

    const productoCreado = {
      ...productoNuevo,
      id: "producto-003"
    };

    mocks.agregarProductoAPI.mockResolvedValue(
      productoCreado
    );

    const { result } = await cargarContexto();

    await act(async () => {

      await result.current.agregarProducto(
        productoNuevo
      );

    });

    expect(
      mocks.agregarProductoAPI
    ).toHaveBeenCalledWith(productoNuevo);

    expect(
      result.current.productos
    ).toHaveLength(3);

    expect(
      result.current.productos
    ).toContainEqual(productoCreado);

  });

  // PRUEBA 3 - PUT
  it("actualiza un producto mediante la API", async () => {

    const datosActualizados = {
      ...productosIniciales[0],
      nombre: "Producto editado",
      precio: 20000,
      stock: 15
    };

    mocks.editarProductoAPI.mockResolvedValue(
      datosActualizados
    );

    const { result } = await cargarContexto();

    await act(async () => {

      await result.current.editarProducto(
        "producto-001",
        datosActualizados
      );

    });

    expect(
      mocks.editarProductoAPI
    ).toHaveBeenCalledWith(
      "producto-001",
      datosActualizados
    );

    expect(
      result.current.productos[0]
    ).toEqual(datosActualizados);

    expect(
      result.current.productos
    ).toHaveLength(2);

  });

  // PRUEBA 4 - DELETE
  it("elimina un producto mediante la API", async () => {

    mocks.eliminarProductoAPI.mockResolvedValue({
      mensaje: "Producto eliminado correctamente"
    });

    const { result } = await cargarContexto();

    await act(async () => {

      await result.current.eliminarProducto(
        "producto-001"
      );

    });

    expect(
      mocks.eliminarProductoAPI
    ).toHaveBeenCalledWith("producto-001");

    expect(
      result.current.productos
    ).toHaveLength(1);

    expect(
      result.current.productos.some(
        producto => producto.id === "producto-001"
      )
    ).toBe(false);

  });

  // PRUEBA 5 - STOCK LOCAL
  it("descuenta el stock local después de una compra", async () => {

    const { result } = await cargarContexto();

    act(() => {

      result.current.descontarStock([
        {
          id: "producto-001",
          cantidad: 2
        }
      ]);

    });

    expect(
      result.current.productos[0].stock
    ).toBe(8);

    expect(
      result.current.productos[1].stock
    ).toBe(8);

  });

  // PRUEBA 6 - ERROR DE CONEXIÓN
  it("controla errores al cargar productos desde la API", async () => {

    mocks.obtenerProductosAPI.mockRejectedValue(
      new Error("Error de conexión simulado")
    );

    const { result } = await cargarContexto();

    expect(
      result.current.productos
    ).toEqual([]);

    expect(
      result.current.errorAPI
    ).toBe("No se pudieron cargar los productos");

    expect(
      result.current.cargando
    ).toBe(false);

  });

});