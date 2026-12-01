import axios from "axios";

const TOKEN_STORAGE_NAME = "token";

const api = axios.create({

  baseURL:
    import.meta.env.VITE_API_URL ??
    "http://localhost:3000/api/v1"

});


// INTERCEPTOR DE SOLICITUDES

api.interceptors.request.use((config) => {

  const token = sessionStorage.getItem(
    TOKEN_STORAGE_NAME
  );

  if (token) {

    config.headers.Authorization =
      `Bearer ${token}`;

  }

  return config;

});


// INTERCEPTOR DE RESPUESTAS

api.interceptors.response.use(

  (response) => response,

  (error) => {

    const estado = error.response?.status;

    const esLogin = error.config?.url?.includes(
      "/auth/iniciar-sesion"
    );

    if (estado === 401 && !esLogin) {

      sessionStorage.removeItem("token");

      sessionStorage.removeItem(
        "usuarioGameZone"
      );

      localStorage.removeItem(
        "usuarioGameZone"
      );

      localStorage.removeItem(
        "nombreUsuarioGameZone"
      );

      localStorage.removeItem(
        "rolGameZone"
      );

      window.location.href = "/login";

    }

    return Promise.reject(error);

  }

);

export default api;