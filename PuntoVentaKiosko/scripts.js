// Simulando productos almacenados en LocalStorage
let productos = [];

// Recuperar los productos desde LocalStorage si existen
if (localStorage.getItem('productos')) {
    productos = JSON.parse(localStorage.getItem('productos'));
} else {
    // Guardar los productos predeterminados si no existen en LocalStorage
    localStorage.setItem('productos', JSON.stringify(productos));
}

let ticket = [];

// Función para eliminar un producto del ticket
function eliminarDelTicket(index) {
    const busquedaInput = document.querySelector('#busqueda');
    ticket.splice(index, 1); // Eliminar el producto del array
    actualizarTicket(); // Actualizar la interfaz
    busquedaInput.focus();

}

// Función para actualizar el ticket en la interfaz (modificada)
function actualizarTicket() {
    const ticketBody = document.querySelector('#ticket tbody');
    ticketBody.innerHTML = '';
    let total = 0;

    ticket.forEach((item, index) => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${item.nombre}</td>
            <td>${item.cantidad}</td>
            <td>${item.precio.toFixed(2)}</td>
            <td>${(item.precio * item.cantidad).toFixed(2)}</td>
            <td><button class="eliminar-btn" onclick="eliminarDelTicket(${index})">Eliminar</button></td>
        `;
        ticketBody.appendChild(fila);
        total += item.precio * item.cantidad;
    });

    document.querySelector('#total').textContent = total.toFixed(2);
}

// Asociar el evento de entrada al campo de búsqueda existente
document.querySelector('#busqueda').addEventListener('input', buscarProducto);

function buscarProducto() {
    const busqueda = document.querySelector('#busqueda').value.trim();

    // Si el valor ingresado es solo números (Código de Barras)
    if (/^\d+$/.test(busqueda)) {
        // Si es un código de barras, procesarlo
        procesarCodigoDeBarras(busqueda);
    } else {
        // Si es texto (búsqueda por nombre), ejecutar la lógica de búsqueda por nombre
        buscarPorNombre(busqueda);
    }
}

function procesarCodigoDeBarras(codigo) {
	const producto = productos.find(p => p.codigos.some(c => c === codigo));
    const productoSeleccionadoDiv = document.querySelector('#producto-seleccionado');
    const productosSelect = document.querySelector('#productos-select');
    const nuevoProductoDiv = document.querySelector('#nuevo-producto');

    if (producto) {
        // Producto encontrado por código de barras
        document.querySelector('#nombre-producto').textContent = producto.nombre;
        document.querySelector('#precio-producto').textContent = producto.precio;
        document.querySelector('#precio-modificado').value = producto.precio;
        document.querySelector('#cantidad').value = 1;

        productoSeleccionadoDiv.style.display = 'block';
        productoSeleccionadoDiv.dataset.productoId = producto.id;
        productosSelect.style.display = 'none';
        nuevoProductoDiv.style.display = 'none';


        producto.codigos.forEach(codigo => {
            const codigoDiv = document.createElement('div');
            codigoDiv.textContent = `Código: ${codigo}`;
            
            // Crear botón de eliminar
            const eliminarBtn = document.createElement('button');
            eliminarBtn.textContent = 'Eliminar';
            eliminarBtn.classList.add('eliminar-btn');
            
            // Llamar a la función para eliminar el código
            eliminarBtn.addEventListener('click', () => {
                eliminarCodigoDeBarras(producto, codigo);
            });

            // Añadir el botón al contenedor del código
            codigoDiv.appendChild(eliminarBtn);
        });

    } else {
        // Producto no encontrado, lógica para asociar código (ya implementada)
        productosSelect.innerHTML = '<option value="">Selecciona un producto</option>';
        productos.forEach(producto => {
            const option = document.createElement('option');
            option.value = producto.id;
            option.textContent = producto.nombre;
            productosSelect.appendChild(option);
        });

        productosSelect.style.display = 'block';
        productoSeleccionadoDiv.style.display = 'none';
        nuevoProductoDiv.style.display = 'none';

        // Asociar el código al producto seleccionado
        productosSelect.addEventListener('change', function () {
            const productoId = this.value;
            if (productoId) {
                const producto = productos.find(p => p.id == productoId);
                producto.codigos.push(codigo); // Asociar el código al producto
                localStorage.setItem('productos', JSON.stringify(productos)); // Guardar en LocalStorage
                alert(`Código de barras asociado al producto: ${producto.nombre}`);
                productosSelect.style.display = 'none';
            }
        });
    }
}


// Función para buscar por nombre
function buscarPorNombre(nombre) {
	
	
    const resultado = productos.filter(producto =>
        producto.nombre.toLowerCase().includes(nombre.toLowerCase())
    );

    const productosSelect = document.querySelector('#productos-select');
    const productoSeleccionadoDiv = document.querySelector('#producto-seleccionado');
    const nuevoProductoDiv = document.querySelector('#nuevo-producto');
	
	if (nombre.length == 0) {
		productosSelect.style.display = 'none';
		return;
	}


    productosSelect.innerHTML = '<option value="">Selecciona un producto</option>';

    if (resultado.length === 1) {
        // Si se encuentra solo un producto, mostrarlo directamente
        const producto = resultado[0];
        document.querySelector('#nombre-producto').textContent = producto.nombre;
        document.querySelector('#precio-producto').textContent = producto.precio;
        document.querySelector('#precio-modificado').value = producto.precio;
        document.querySelector('#cantidad').value = 1;

        productoSeleccionadoDiv.style.display = 'block';
        productosSelect.style.display = 'none';
        nuevoProductoDiv.style.display = 'none';
        productoSeleccionadoDiv.dataset.productoId = producto.id;
    } else if (resultado.length > 1) {
        // Si hay más de un producto, mostrar el selector para elegir uno
        productosSelect.style.display = 'block';
        resultado.forEach(producto => {
            const option = document.createElement('option');
            option.value = producto.id;
            option.textContent = producto.nombre;
            productosSelect.appendChild(option);
        });

        productoSeleccionadoDiv.style.display = 'none';
        nuevoProductoDiv.style.display = 'none';
    } else if (resultado.length === 0 && nombre !== "") {
        // Si no se encuentra ningún producto, mostrar opción para agregar uno nuevo
        productoSeleccionadoDiv.style.display = 'none';
        nuevoProductoDiv.style.display = 'block';
        productosSelect.style.display = 'none';

        document.querySelector('#nuevo-nombre').value = nombre; // Copiar el texto de búsqueda
    } else {
        productoSeleccionadoDiv.style.display = 'none';
        nuevoProductoDiv.style.display = 'none';
        productosSelect.style.display = 'none';
    }
}



function actualizarVentasDelDia() {
    const ventas = JSON.parse(localStorage.getItem('ventas')) || [];
    const ventasDiaBody = document.querySelector('#ventas-dia tbody');
    ventasDiaBody.innerHTML = ''; // Clear previous entries
	const ultimasCienVentas = ventas.slice().reverse().slice(0, 100);


	ultimasCienVentas.forEach((venta, index) => { // Usamos 'index' en lugar de 'reverseIndex'
		const totalVenta = venta.items.reduce((sum, item) => sum + item.precio * item.cantidad, 0);
		const fila = document.createElement('tr');
		
		// NOTA CLAVE: El índice para 'mostrarDetalleVenta'
		// Ahora necesitas encontrar el índice original de la venta en el array 'ventas'
		// ya que estamos iterando sobre 'ultimasCienVentas'.
		const indiceOriginal = ventas.indexOf(venta);
		
		fila.innerHTML = `
			<td>${venta.fechaHora}</td>
			<td>${totalVenta.toFixed(2)}</td>
			<td><button onclick="mostrarDetalleVenta(${indiceOriginal})">🔍 Ver Detalle</button></td>
		`;
		
		ventasDiaBody.appendChild(fila);
	});
}




function mostrarDetalleVenta(index) {
    const ventas = JSON.parse(localStorage.getItem('ventas')) || [];
    const venta = ventas[index];
    if (venta) {
        document.querySelector('#detalle-fecha-hora').textContent = venta.fechaHora;

        const detalleItems = document.querySelector('#detalle-items');
        detalleItems.innerHTML = '';

        venta.items.forEach(item => {
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td>${item.nombre}</td>
                <td>${item.cantidad}</td>
                <td>${item.precio.toFixed(2)}</td>
                <td>${(item.precio * item.cantidad).toFixed(2)}</td>
            `;
            detalleItems.appendChild(fila);
        });

        // Open the modal
        document.querySelector('#detalle-venta-modal').style.display = 'block';
    }
}

 

function seleccionarProducto() {
    const productoId = document.querySelector('#productos-select').value;
    const producto = productos.find(p => p.id == productoId);

    if (producto) {
        document.querySelector('#nombre-producto').textContent = producto.nombre;
        document.querySelector('#precio-producto').textContent = producto.precio;
        document.querySelector('#precio-modificado').value = producto.precio;
        document.querySelector('#cantidad').value = 1;

        // Mostrar los detalles del producto seleccionado
        const productoSeleccionado = document.querySelector('#producto-seleccionado');
        productoSeleccionado.style.display = 'block';
        productoSeleccionado.dataset.productoId = producto.id;  // Asignar el ID seleccionado

        document.querySelector('#productos-select').style.display = 'none'; // Ocultar el selector
    }
}


// Función para agregar el producto al ticket
function agregarAlTicket() {
    const productoId = document.querySelector('#producto-seleccionado').dataset.productoId;
    const cantidad = parseInt(document.querySelector('#cantidad').value);
    const precioModificado = parseFloat(document.querySelector('#precio-modificado').value);
	const codigoIngresado = document.querySelector('#busqueda').value.trim();

    const producto = productos.find(p => p.id == productoId);
    
    if (producto) {
        // Verificar si el código ya está asociado
        if (!producto.codigos.includes(codigoIngresado) && /^\d+$/.test(codigoIngresado)) {
            producto.codigos.push(codigoIngresado); // Asociar el código al producto
            console.log(`Código ${codigoIngresado} asociado al producto ${producto.nombre}`);
        }		
		
        ticket.push({
            nombre: producto.nombre,
            cantidad: cantidad,
            precio: precioModificado
        });
		producto.precio = precioModificado;
        localStorage.setItem('productos', JSON.stringify(productos)); // Guardar cambios en LocalStorage
		

        actualizarTicket();

        // Limpiar el campo de búsqueda y volver a enfocar
        const busquedaInput = document.querySelector('#busqueda');
        busquedaInput.value = '';
        busquedaInput.focus();

        document.querySelector('#producto-seleccionado').style.display = 'none';
    }
}



// Función para agregar un nuevo producto al inventario y al ticket
function agregarNuevoProducto() {
    const nombreNuevo = document.querySelector('#nuevo-nombre').value.trim();
    const precioNuevo = parseFloat(document.querySelector('#nuevo-precio').value);
    const cantidadNueva = parseInt(document.querySelector('#nueva-cantidad').value);

    if (nombreNuevo && !isNaN(precioNuevo) && !isNaN(cantidadNueva)) {
        // Crear nuevo producto
		const nuevoProducto = {
			id: productos.length > 0 
				? Math.max(...productos.map(producto => producto.id)) + 1 
				: 1, // Si el arreglo está vacío, iniciar en 1
			nombre: nombreNuevo,
			precio: precioNuevo,
			proveedor: 'Proveedor Desconocido',
			codigos: []
		};
        // Agregar el nuevo producto al inventario
        productos.push(nuevoProducto);
        localStorage.setItem('productos', JSON.stringify(productos)); // Guardar en LocalStorage

        // Agregar el nuevo producto al ticket
        ticket.push({
            nombre: nombreNuevo,
            cantidad: cantidadNueva,
            precio: precioNuevo
        });

        // Actualizar el ticket
        actualizarTicket();

        // Limpiar campos
        document.querySelector('#nuevo-nombre').value = '';
        document.querySelector('#nuevo-precio').value = '';
        document.querySelector('#nueva-cantidad').value = 1;
        document.querySelector('#nuevo-producto').style.display = 'none'; // Ocultar formulario
    }
}

/*

function finalizarTicket() {
    if (ticket.length === 0) {
        mostrarMensaje("No hay productos en el ticket.", "error");
        return;
    }

    const fechaHora = new Date().toLocaleString();
    let ventas = JSON.parse(localStorage.getItem('ventas')) || [];
    ventas.push({ fechaHora, items: ticket });
    localStorage.setItem('ventas', JSON.stringify(ventas));

    ticket = [];
    actualizarTicket();
    actualizarVentasDelDia(); // Call to update the daily sales summary

    mostrarMensaje("Ticket finalizado y guardado con éxito.", "success");

    const busquedaInput = document.querySelector('#busqueda');
    busquedaInput.value = '';
    busquedaInput.focus();
}

*/

function finalizarTicket() {
    if (ticket.length === 0) {
        mostrarMensaje("No hay productos en el ticket.", "error");
        return;
    }

    const total = parseFloat(document.querySelector('#total').textContent);

	/*
    // Solicitar al usuario el monto con el que paga
    let montoPago = parseFloat(prompt(`El total es $${total.toFixed(2)}. Ingrese el monto con el que paga:`));
	
    if (isNaN(montoPago) ) {
        mostrarMensaje("Ticket Finalizado", "error");
    }
	else {
		const vuelto = montoPago - total;
		// Mostrar mensaje con el vuelto
		mostrarMensaje(`Ticket finalizado. Vuelto: $${vuelto.toFixed(2)}`, "success");
	}
	*/
	 mostrarMensaje("Ticket Finalizado", "error");

	// Registrar la venta en localStorage
	const now = new Date();
	const fechaHora = `${now.toLocaleDateString()} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
	let ventas = JSON.parse(localStorage.getItem('ventas')) || [];
	ventas.push({ fechaHora, items: ticket });
	localStorage.setItem('ventas', JSON.stringify(ventas));

	// Vaciar el ticket
	ticket = [];
	actualizarTicket();
	actualizarVentasDelDia(); // Actualizar el resumen de ventas

    // Limpiar el campo de búsqueda y volver a enfocar
    const busquedaInput = document.querySelector('#busqueda');
    busquedaInput.value = '';
    busquedaInput.focus();
}

// Función para mostrar mensajes temporales
function mostrarMensaje(mensaje, tipo) {
    const mensajeDiv = document.createElement('div');
    mensajeDiv.className = `mensaje-flotante ${tipo}`; // Añadir clases para estilos personalizados
    mensajeDiv.innerHTML = `
        <i class="${tipo === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle'}"></i>
        ${mensaje}
    `;
    document.body.appendChild(mensajeDiv);

    // Ocultar mensaje después de 3 segundos
    setTimeout(() => {
        mensajeDiv.classList.add('desaparecer'); // Agrega una clase para la animación de desaparición
        mensajeDiv.addEventListener('transitionend', () => mensajeDiv.remove());
    }, 3000);
}



// Event listeners
document.querySelector('#busqueda').addEventListener('input', buscarProducto);
document.querySelector('#productos-select').addEventListener('change', seleccionarProducto);
document.querySelector('#agregar-producto').addEventListener('click', agregarAlTicket);
document.querySelector('#agregar-nuevo-producto').addEventListener('click', agregarNuevoProducto);
document.querySelector('#finalizar-ticket').addEventListener('click', finalizarTicket);

// Llama a la función cuando la página se cargue
document.addEventListener('DOMContentLoaded', () => {
    
    actualizarVentasDelDia(); // Si tienes otras funciones para inicializar
});

// Close the modal when the close button is clicked
document.querySelector('.close-button').addEventListener('click', () => {
    document.querySelector('#detalle-venta-modal').style.display = 'none';
});

// Close the modal when clicking outside the modal content
window.addEventListener('click', event => {
    const modal = document.querySelector('#detalle-venta-modal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
});





// Función para enfocar el campo de búsqueda
function enfocarBusqueda() {
    const busquedaInput = document.querySelector('#busqueda');
    if (busquedaInput) {
        busquedaInput.focus();
    }
}

// Detectar cuando la pestaña de Chrome está activa
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
        enfocarBusqueda(); // Enfocar el campo de búsqueda si la pestaña es visible
    }
});

// Llamar a enfocarBusqueda al cargar la página
document.addEventListener('DOMContentLoaded', enfocarBusqueda);



function eliminarCodigoDeBarras(producto, codigo) {
    const index = producto.codigos.indexOf(codigo);
    if (index !== -1) {
        producto.codigos.splice(index, 1); // Eliminar el código del array
        localStorage.setItem('productos', JSON.stringify(productos)); // Actualizar en LocalStorage
        alert(`Código de barras "${codigo}" eliminado del producto: ${producto.nombre}`);

        // Limpiar el campo de búsqueda y ocultar el botón
        document.querySelector('#busqueda').value = '';
        document.querySelector('#producto-seleccionado').style.display = 'none';
        document.querySelector('#eliminar-codigo').style.display = 'none';
    }
}

function procesarCodigoDeBarras(codigo) {
    const producto = productos.find(p => p.codigos.includes(codigo));
    const productoSeleccionadoDiv = document.querySelector('#producto-seleccionado');
    const productosSelect = document.querySelector('#productos-select');
    const nuevoProductoDiv = document.querySelector('#nuevo-producto');
	const eliminarCodigoBtn = document.querySelector('#eliminar-codigo');
	//console.log(eliminarCodigoBtn.style.display)

    if (producto) {
        // Producto encontrado por código de barras
        document.querySelector('#nombre-producto').textContent = producto.nombre;
        document.querySelector('#precio-producto').textContent = producto.precio;
        document.querySelector('#precio-modificado').value = producto.precio;
        document.querySelector('#cantidad').value = 1;

        productoSeleccionadoDiv.style.display = 'block';
        productoSeleccionadoDiv.dataset.productoId = producto.id;
        productosSelect.style.display = 'none';
        nuevoProductoDiv.style.display = 'none';

        // Mostrar el botón para eliminar el código de barras si no es el producto correcto
        //eliminarCodigoBtn.style.display = 'block';
        eliminarCodigoBtn.onclick = function () {
            eliminarCodigoDeBarras(producto, codigo);  // Eliminar el código de barras ingresado
        };
        producto.codigos.forEach(codigo => {
            const codigoDiv = document.createElement('div');
            codigoDiv.textContent = codigo;
            const eliminarBtn = document.createElement('button');
            eliminarBtn.textContent = 'Eliminar';
            eliminarBtn.classList.add('eliminar-btn');
            eliminarBtn.addEventListener('click', () => {
                eliminarCodigoDeBarras(producto, codigo);
            });

            codigoDiv.appendChild(eliminarBtn);
        });
    } else {
        eliminarCodigoBtn.style.display = 'none';		
        // Producto no encontrado, lógica para asociar código (ya implementada)
        productosSelect.innerHTML = '<option value="">Selecciona un producto</option>';
        productos.sort((a, b) => a.nombre.localeCompare(b.nombre)).forEach(producto => {
            const option = document.createElement('option');
            option.value = producto.id;
            option.textContent = producto.nombre;
            productosSelect.appendChild(option);
        });

        productosSelect.style.display = 'block';
        productoSeleccionadoDiv.style.display = 'none';
        nuevoProductoDiv.style.display = 'none';

        // Asociar el código al producto seleccionado
        productosSelect.addEventListener('change', function () {
            const productoId = this.value;
            if (productoId) {
                const producto = productos.find(p => p.id == productoId);
                //producto.codigos.push(codigo); // Asociar el código al producto
                //localStorage.setItem('productos', JSON.stringify(productos)); // Guardar en LocalStorage
                //alert(`Código de barras asociado al producto: ${producto.nombre}`);
                productosSelect.style.display = 'none';
            }
        });
    }
}

document.addEventListener('keydown', function (event) {
    if (event.code === 'NumpadAdd') {
        const botonAgregar = document.querySelector('#agregar-producto');
        
        // Verificar si el botón existe y es visible
        if (botonAgregar && botonAgregar.offsetParent !== null) {
            agregarAlTicket();
            event.preventDefault(); // Previene el comportamiento por defecto
        }
    }
    if (event.code === 'End') {
        const botonFinalizar = document.querySelector('#finalizar-ticket');
        
        // Verificar si el botón "Finalizar Ticket" existe y es visible
        if (botonFinalizar && botonFinalizar.offsetParent !== null) {
            finalizarTicket();
            event.preventDefault(); // Previene cualquier comportamiento por defecto asociado a la tecla.
        }
    }	
});

