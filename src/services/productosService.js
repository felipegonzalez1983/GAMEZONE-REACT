import api from "./api";

const API_URL = "/productos";

export async function obtenerProductosAPI() {
  const respuesta = await api.get(API_URL);

  return respuesta.data.map((producto) => ({
    ...producto,
    id: producto._id
  }));
}
