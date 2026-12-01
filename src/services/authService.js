import api from "./api";

export async function iniciarSesionAPI(
  email,
  password
) {

  const respuesta = await api.post(
    "/auth/iniciar-sesion",
    {
      email,
      password
    }
  );

  return respuesta.data;

}