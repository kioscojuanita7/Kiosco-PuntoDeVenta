  // Importar Firebase y Firestore
  import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
  import { getFirestore, collection, addDoc, getDocs } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

  // Configuración de Firebase
  const firebaseConfig = {
    apiKey: "AIzaSyCprc4Q8XfjyfgBbGkuoC8YB2O6xIYSiUU",
    authDomain: "kioskojuanita-1f044.firebaseapp.com",
    projectId: "kioskojuanita-1f044",
    storageBucket: "kioskojuanita-1f044.firebasestorage.app",
    messagingSenderId: "779096442085",
    appId: "1:779096442085:web:f59650c8f1803a2014000c",
    measurementId: "G-YBVEVMH95N"
  };

  // Inicializar Firebase y Firestore
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  // Función para subir productos a Firestore
  async function subirProductosAFirebase() {
    const productos = JSON.parse(localStorage.getItem('productos')) || [];
    const productosCollection = collection(db, "productos");

    try {
      for (const producto of productos) {
        await addDoc(productosCollection, producto);
      }
      console.log("Productos subidos a Firestore con éxito.");
      alert("Productos subidos a Firebase.");
    } catch (error) {
      console.error("Error al subir productos:", error);
    }
  }

  // Función para cargar productos desde Firestore al localStorage
  async function cargarProductosDesdeFirebase() {
    const productosCollection = collection(db, "productos");

    try {
      const querySnapshot = await getDocs(productosCollection);
      const productos = querySnapshot.docs.map(doc => doc.data());

      localStorage.setItem('productos', JSON.stringify(productos));
      console.log("Productos cargados desde Firestore.");
    } catch (error) {
      console.error("Error al cargar productos:", error);
    }
  }

  // Llama a cargar productos cuando se cargue la página
  document.addEventListener('DOMContentLoaded', async () => {
    await cargarProductosDesdeFirebase();
    console.log("Productos inicializados en localStorage.");
  });
