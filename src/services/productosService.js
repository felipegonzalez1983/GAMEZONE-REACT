import api from "./api";

const API_URL = "/productos";

// Adaptar el identificador de MongoDB para React
function normalizarProducto(producto) {
  return {
    ...producto,
    id: producto._id
  };
}

// GET - Obtener todos los productos
export async function obtenerProductosAPI() {
  const respuesta = await api.get(API_URL);

  return respuesta.data.map(normalizarProducto);
}

// POST - Crear un producto
export async function agregarProductoAPI(nuevoProducto) {
  const respuesta = await api.post(API_URL, {
    ...nuevoProducto,
    precio: Number(nuevoProducto.precio),
    stock: Number(nuevoProducto.stock)
  });

  return normalizarProducto(respuesta.data.producto);
}

// PUT - Actualizar un producto
export async function editarProductoAPI(
  idProducto,
  datosActualizados
) {
  const datos = { ...datosActualizados };

  if (datos.precio !== undefined) {
    datos.precio = Number(datos.precio);
  }

  if (datos.stock !== undefined) {
    datos.stock = Number(datos.stock);
  }

  const respuesta = await api.put(
    `${API_URL}/${idProducto}`,
    datos
  );

  return normalizarProducto(respuesta.data.producto);
}

// DELETE - Eliminar un producto
export async function eliminarProductoAPI(idProducto) {
  const respuesta = await api.delete(
    `${API_URL}/${idProducto}`
  );

  return respuesta.data;
}