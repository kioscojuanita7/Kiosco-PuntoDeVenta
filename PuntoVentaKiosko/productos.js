// Productos almacenados en localStorage
let productos = JSON.parse(localStorage.getItem('productos')) || [];

// Referencias al DOM
const formAgregar = document.getElementById('form-agregar-producto');
const tablaProductos = document.querySelector('#tabla-productos tbody');


// Renderizar tabla de productos
/*
function renderizarProductos() {
    tablaProductos.innerHTML = '';
    productos.forEach((producto, index) => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${producto.id}</td>
            <td>${producto.nombre}</td>
            <td>${producto.precio.toFixed(2)}</td>
            <td>${producto.codigos.join(', ') || 'N/A'}</td>
            <td>
                <button onclick="editarProducto(${index})">Editar</button>
                <button onclick="eliminarProducto(${index})">Eliminar</button>
                <button onclick="limpiarCodigos(${index})">Limpiar Códigos</button>
            </td>
        `;
        tablaProductos.appendChild(fila);
    });
}
*/
function renderizarProductos() {
    // Limpiar tabla
    tablaProductos.innerHTML = '';

    // Ordenar los productos por el primer código (codigos[0])
    const productosOrdenados = [...productos].sort((a, b) => {
        const codigoA = a.nombre || '';
        const codigoB = b.nombre || '';
        return codigoA.localeCompare(codigoB);
    });

    // Generar las filas de la tabla
    productosOrdenados.forEach((producto, index) => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${producto.id}</td>
            <td>${producto.nombre}</td>
            <td>${producto.precio.toFixed(2)}</td>
            <td>${producto.codigos.join(', ') || 'N/A'}</td>
            <td>
                <button onclick="editarProducto(${producto.id})">Editar</button>
                <button onclick="eliminarProducto(${producto.id})">Eliminar</button>
                <button onclick="limpiarCodigos(${producto.id})">Limpiar Códigos</button>
            </td>
        `;
        tablaProductos.appendChild(fila);
    });

    // Buscar y corregir IDs repetidos
    const idCounts = productos.reduce((acc, producto) => {
        acc[producto.id] = (acc[producto.id] || 0) + 1;
        return acc;
    }, {});

    const productosRepetidos = Object.entries(idCounts)
        .filter(([_, count]) => count > 1)
        .map(([id]) => id);

    if (productosRepetidos.length > 0) {
        productosRepetidos.forEach((idRepetido) => {
            const repetidos = productos.filter((producto) => producto.id === idRepetido);
            
            // Mantener el primer producto con el ID original
            for (let i = 1; i < repetidos.length; i++) {
                let nuevoId;
                do {
                    nuevoId = `ID-${Math.floor(Math.random() * 100000)}`; // Generar un nuevo ID único
                } while (productos.some((producto) => producto.id === nuevoId));

                repetidos[i].id = nuevoId; // Asignar el nuevo ID
            }
        });

        // Mostrar productos con IDs corregidos al final de la tabla
        const filaCorreccion = document.createElement('tr');
        filaCorreccion.innerHTML = `
            <td colspan="5" style="color: blue; text-align: left;">
                <strong>Se corrigieron IDs repetidos automáticamente.</strong>
            </td>
        `;
        tablaProductos.appendChild(filaCorreccion);
    }
	
	// Generar y agregar el textarea con las sentencias SQL
    // const sqlInserts = generarSQLInserts();
    //const textarea = document.createElement('textarea');
    //textarea.value = sqlInserts;
    //textarea.rows = 10; // Ajusta el número de filas según sea necesario
    //textarea.cols = 80; // Ajusta el número de columnas según sea necesario
    //document.body.appendChild(textarea);
}




// Agregar producto
formAgregar.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = document.getElementById('nombre-producto').value.trim();
    const precio = parseFloat(document.getElementById('precio-producto').value);
    const codigo = document.getElementById('codigo-producto').value.trim();

    const maxId = productos.length > 0 
        ? Math.max(...productos.map(producto => producto.id)) 
        : 0;

    const nuevoProducto = {
        id: maxId + 1,
        nombre,
        precio,
        codigos: codigo ? [codigo] : [],
    };

    productos.push(nuevoProducto);
    localStorage.setItem('productos', JSON.stringify(productos));
    formAgregar.reset();
    renderizarProductos();
});


function editarProducto(id) {
    const producto = productos.find(p => p.id === id);
    if (!producto) return;

    const nuevoNombre = prompt('Editar nombre:', producto.nombre) || producto.nombre;
    const nuevoPrecio = parseFloat(prompt('Editar precio:', producto.precio)) || producto.precio;
    const nuevoCodigo = prompt('Agregar código de barras (dejar vacío para no agregar):');

    producto.nombre = nuevoNombre;
    producto.precio = nuevoPrecio;
    if (nuevoCodigo) {
        producto.codigos.push(nuevoCodigo);
    }

    localStorage.setItem('productos', JSON.stringify(productos));
    renderizarProductos();
}

function eliminarProducto(id) {
    const index = productos.findIndex(p => p.id === id);
    if (index === -1) return;

    if (confirm('¿Seguro que deseas eliminar este producto?')) {
        productos.splice(index, 1);
        localStorage.setItem('productos', JSON.stringify(productos));
        renderizarProductos();
    }
}

function limpiarCodigos(id) {
    const producto = productos.find(p => p.id === id);
    if (!producto) return;

    if (confirm(`¿Estás seguro de que quieres limpiar todos los códigos de barras del producto "${producto.nombre}"?`)) {
        producto.codigos = []; // Vaciar los códigos
        localStorage.setItem('productos', JSON.stringify(productos)); // Actualizar en LocalStorage
        alert(`Se han limpiado todos los códigos de barras del producto "${producto.nombre}".`);
        renderizarProductos(); // Actualizar la tabla
    }
}



// Inicializar
renderizarProductos();

function corregirIDsDuplicados() {
    let productos = JSON.parse(localStorage.getItem('productos')) || [];
    
    let idsExistentes = new Set();
    let maxID = 0;

    // Encontrar IDs existentes y el máximo ID actual
    productos.forEach(producto => {
        idsExistentes.add(producto.id);
        if (producto.id > maxID) {
            maxID = producto.id;
        }
    });

    let productosCorregidos = productos.map(producto => {
        if (productos.filter(p => p.id === producto.id).length > 1) {
            // Si el ID está repetido, asignar un nuevo ID único
            maxID++;
            producto.id = maxID;
        }
        return producto;
    });

    // Guardar los productos corregidos en localStorage
    localStorage.setItem('productos', JSON.stringify(productosCorregidos));

    console.log("Corrección de IDs duplicados completada.");
}

// Llamar a la función para corregir los IDs
//corregirIDsDuplicados();



function generarSQLInserts() {
    let sql = '';
    productos.forEach(producto => {
        const codigos = JSON.stringify(producto.codigos); // Convertir array de códigos a JSON string
        sql += `INSERT INTO productos (id, nombre, precio, codigos) VALUES (${producto.id}, '${producto.nombre}', ${producto.precio}, '${codigos}');\n`;
    });
    return sql;
}