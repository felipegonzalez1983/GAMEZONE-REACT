import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  obtenerProductosAPI,
  agregarProductoAPI,
  editarProductoAPI,
  eliminarProductoAPI
} from "../services/productosService";

const ProductosContext = createContext();

export function ProductosProvider({ children }) {

  // ESTADOS DE PRODUCTOS
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorAPI, setErrorAPI] = useState(null);

  // GET - CARGAR PRODUCTOS DESDE MONGODB
  useEffect(() => {

    let activo = true;

    async function cargarProductos() {

      try {

        const productosMongoDB =
          await obtenerProductosAPI();

        if (!activo) return;

        setProductos(productosMongoDB);
        setErrorAPI(null);

        console.log(
          "Productos cargados desde MongoDB:",
          productosMongoDB
        );

      } catch (error) {

        if (!activo) return;

        console.error(
          "Error al conectar con Express:",
          error
        );

        setErrorAPI(
          "No se pudieron cargar los productos"
        );

      } finally {

        if (activo) {
          setCargando(false);
        }

      }
    }

    cargarProductos();

    return () => {
      activo = false;
    };

  }, []);

  // POST - AGREGAR PRODUCTO
  async function agregarProducto(nuevoProducto) {

    try {

      setErrorAPI(null);

      const productoCreado =
        await agregarProductoAPI(nuevoProducto);

      setProductos((productosActuales) => [
        ...productosActuales,
        productoCreado
      ]);

      return productoCreado;

    } catch (error) {

      console.error(
        "Error al agregar producto:",
        error
      );

      setErrorAPI(
        error.response?.data?.mensaje ||
        "No se pudo agregar el producto"
      );

      throw error;

    }
  }

  // PUT - EDITAR PRODUCTO
  async function editarProducto(
    idProducto,
    datosActualizados
  ) {

    try {

      setErrorAPI(null);

      const productoActualizado =
        await editarProductoAPI(
          idProducto,
          datosActualizados
        );

      setProductos((productosActuales) =>
        productosActuales.map((producto) =>
          String(producto.id) === String(idProducto)
            ? productoActualizado
            : producto
        )
      );

      return productoActualizado;

    } catch (error) {

      console.error(
        "Error al editar producto:",
        error
      );

      setErrorAPI(
        error.response?.data?.mensaje ||
        "No se pudo editar el producto"
      );

      throw error;

    }
  }

  // DELETE - ELIMINAR PRODUCTO
  async function eliminarProducto(idProducto) {

    try {

      setErrorAPI(null);

      await eliminarProductoAPI(idProducto);

      setProductos((productosActuales) =>
        productosActuales.filter(
          (producto) =>
            String(producto.id) !== String(idProducto)
        )
      );

      return true;

    } catch (error) {

      console.error(
        "Error al eliminar producto:",
        error
      );

      setErrorAPI(
        error.response?.data?.mensaje ||
        "No se pudo eliminar el producto"
      );

      throw error;

    }
  }

  // DESCONTAR STOCK LOCALMENTE
  // Pendiente de integrar con el backend de compras
  function descontarStock(productosComprados) {

    setProductos((productosActuales) =>
      productosActuales.map((producto) => {

        const productoComprado =
          productosComprados.find(
            (item) =>
              String(item.id) === String(producto.id)
          );

        if (!productoComprado) {
          return producto;
        }

        const nuevoStock =
          producto.stock -
          productoComprado.cantidad;

        return {
          ...producto,
          stock: Math.max(0, nuevoStock)
        };

      })
    );
  }

  return (
    <ProductosContext.Provider
      value={{
        productos,
        cargando,
        errorAPI,
        agregarProducto,
        editarProducto,
        eliminarProducto,
        descontarStock
      }}
    >
      {children}
    </ProductosContext.Provider>
  );
}

export function useProductos() {
  return useContext(ProductosContext);
}