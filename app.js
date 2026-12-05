
(() => {
  const $ = (id) => document.getElementById(id);
  const costo = $('costo'), precio = $('precio');
  const cop = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
  const pct = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 });

  const leer = (el) => Number(el.value.replace(/\D/g, '')) || 0;

  function formatear(el) {
    const n = leer(el);
    el.value = n ? cop.format(n) : '';
  }

  function calcular() {
    const c = leer(costo), p = leer(precio);
    const caja = $('resultado');
    if (!c && !p) return mostrar(caja, 'vacio', 'Ingresa costo y precio para ver tu ganancia', 0, null, null, 0);

    const g = p - c;
    const rent = c > 0 ? (g / c) * 100 : null;
    const marg = p > 0 ? (g / p) * 100 : null;

    let estado, texto;
    if (g < 0) { estado = 'perdida'; texto = 'Estás perdiendo dinero'; }
    else if (g === 0) { estado = 'baja'; texto = 'Sin ganancia: solo recuperas el costo'; }
    else if (marg !== null && marg < 20) { estado = 'baja'; texto = 'Ganancia baja'; }
    else { estado = 'ganancia'; texto = 'Buena ganancia'; }

    mostrar(caja, estado, texto, g, rent, marg, Math.max(0, Math.min(100, marg ?? 0)));
  }

  function mostrar(caja, estado, texto, g, rent, marg, barra) {
    caja.dataset.estado = estado;
    $('estado').textContent = texto;
    $('ganancia').textContent = (g < 0 ? '-$ ' : '$ ') + cop.format(Math.abs(g));
    $('rentabilidad').textContent = rent === null ? '—' : pct.format(rent) + ' %';
    $('margen').textContent = marg === null ? '—' : pct.format(marg) + ' %';
    $('barra').style.width = barra + '%';
  }

  [costo, precio].forEach((el) => el.addEventListener('input', () => {
    formatear(el);
    calcular();
  }));

  $('limpiar').addEventListener('click', () => {
    costo.value = '';
    precio.value = '';
    calcular();
    costo.focus();
  });

  // INVENTARIO
  const CLAVE_INVENTARIO = 'mis-ganancias-inventario';

  let productos = [];
  try {
    productos = JSON.parse(localStorage.getItem(CLAVE_INVENTARIO)) || [];
    if (!Array.isArray(productos)) productos = [];
  } catch (error) {
    productos = [];
  }

  function guardarInventario() {
    localStorage.setItem(CLAVE_INVENTARIO, JSON.stringify(productos));
  }
  
// HISTORIAL DE VENTAS
const CLAVE_HISTORIAL = 'mis-ganancias-historial';

let ventas = [];

try {
  ventas = JSON.parse(localStorage.getItem(CLAVE_HISTORIAL)) || [];
  if (!Array.isArray(ventas)) ventas = [];
} catch (error) {
  ventas = [];
}

function guardarHistorial() {
  localStorage.setItem(CLAVE_HISTORIAL, JSON.stringify(ventas));
}

function mostrarHistorial() {
  const lista = $('lista-historial');
  const totalVentas = $('total-ventas');
  const totalGanancias = $('total-ganancias');

  lista.innerHTML = '';

  const cop = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  });

  const sumaVentas = ventas.reduce((suma, venta) => suma + venta.total, 0);
  const sumaGanancias = ventas.reduce((suma, venta) => suma + venta.ganancia, 0);

  totalVentas.textContent = cop.format(sumaVentas);
  totalGanancias.textContent = cop.format(sumaGanancias);

  if (ventas.length === 0) {
    lista.textContent = 'Todavía no tienes ventas registradas.';
    return;
  }

  ventas.forEach(venta => {
    const elemento = document.createElement('p');
    elemento.textContent =
      venta.producto + ' - ' +
      venta.cantidad + ' unidades - ' +
      cop.format(venta.total) +
      ' - Ganancia: ' + cop.format(venta.ganancia);

    lista.appendChild(elemento);
  });
}
  
  function mostrarProductos() {
    const lista = $('lista-productos');
    lista.innerHTML = '';

    if (productos.length === 0) {
      lista.textContent = 'Todavía no tienes productos guardados.';
      return;
    }

    productos.forEach((producto, indice) => {
      const tarjeta = document.createElement('div');
      tarjeta.className = 'producto-guardado';

      const nombre = document.createElement('h3');
      nombre.textContent = producto.nombre;

      const detalles = document.createElement('p');
      detalles.textContent =
        'Costo: $ ' + cop.format(producto.costo) +
        ' | Venta: $ ' + cop.format(producto.precio) +
        ' | Cantidad: ' + producto.cantidad;

      const ganancia = document.createElement('p');
      ganancia.textContent =
        'Ganancia por unidad: $ ' + cop.format(producto.precio - producto.costo);

      const eliminar = document.createElement('button');
      eliminar.type = 'button';
      eliminar.textContent = 'Eliminar';
      eliminar.addEventListener('click', () => {
        productos.splice(indice, 1);
        guardarInventario();
        mostrarProductos();
      });

const vender = document.createElement('button');
vender.type = 'button';
vender.textContent = 'Registrar venta';

vender.addEventListener('click', () => {
  const cantidadVenta = Number(
    prompt('¿Cuántas unidades deseas vender?')
  );

  if (!Number.isInteger(cantidadVenta) || cantidadVenta <= 0) {
    alert('Ingresa una cantidad válida.');
    return;
  }

  if (cantidadVenta > producto.cantidad) {
    alert('No tienes suficientes unidades disponibles.');
    return;
  }

  producto.cantidad -= cantidadVenta;

  ventas.push({
    producto: producto.nombre,
    cantidad: cantidadVenta,
    total: producto.precio * cantidadVenta,
    ganancia: (producto.precio - producto.costo) * cantidadVenta,
    fecha: new Date().toLocaleString('es-CO')
  });

  guardarInventario();
  guardarHistorial();
  mostrarProductos();
  mostrarHistorial();

  alert('¡Venta registrada correctamente!');
});

      
tarjeta.append(nombre, detalles, ganancia, vender, eliminar);

lista.appendChild(tarjeta);
});
    
  }

  $('guardar-producto').addEventListener('click', () => {
    const nombre = $('producto-nombre').value.trim();
    const productoCosto = Number($('producto-costo').value);
    const productoPrecio = Number($('producto-precio').value);
    const cantidad = Number($('producto-cantidad').value);

    if (!nombre || !Number.isFinite(productoCosto) ||
        !Number.isFinite(productoPrecio) ||
        !Number.isInteger(cantidad) ||
        productoCosto < 0 || productoPrecio < 0 || cantidad <= 0) {
      alert('Revisa los datos. Escribe un nombre, costos y precios válidos y una cantidad mayor que cero.');
      return;
    }

    productos.push({
      nombre,
      costo: productoCosto,
      precio: productoPrecio,
      cantidad
    });

    guardarInventario();

    $('producto-nombre').value = '';
    $('producto-costo').value = '';
    $('producto-precio').value = '';
    $('producto-cantidad').value = '';

    mostrarProductos();
    alert('Producto guardado correctamente.');
  });

  calcular();
  mostrarProductos();
  mostrarHistorial();
  })();


