const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const admin = require('firebase-admin');

// Importa el archivo de credenciales de Firebase
const serviceAccount = require('./credencial.json');

// Inicializa Firebase Admin con las credenciales
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// Referencia a la base de datos (Firestore)
const db = admin.firestore();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

// Ruta de prueba, puedes eliminarla una vez que hayas comprobado la conexión
app.get('/api/test', (req, res) => {
  res.send('Backend API is working!');
});

// Ruta para guardar un nuevo equipo en la base de datos
app.post('/api/inventario', async (req, res) => {
  try {
    const data = req.body;
    // Agrega un campo de timestamp para saber cuándo se creó el registro
    data.timestamp = new Date();

    // Guarda el documento en la colección 'inventario'
    const docRef = await db.collection('inventario').add(data);
    
    console.log("Documento escrito con ID: ", docRef.id);
    res.status(201).send({ message: "Equipo guardado con éxito", id: docRef.id });

  } catch (error) {
    console.error("Error al guardar el equipo: ", error);
    res.status(500).send({ message: "Error al guardar el equipo." });
  }
});

// RUTA NUEVA: Ruta para actualizar un equipo existente por su ID
app.put('/api/inventario/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const data = req.body;

    // Actualiza el documento en la colección 'inventario'
    await db.collection('inventario').doc(id).update(data);
    
    console.log("Documento actualizado con ID: ", id);
    res.status(200).send({ message: "Equipo actualizado con éxito." });

  } catch (error) {
    console.error("Error al actualizar el equipo: ", error);
    res.status(500).send({ message: "Error al actualizar el equipo." });
  }
});

// NUEVA RUTA: Ruta para consultar todos los equipos
app.get('/api/inventario', async (req, res) => {
  try {
    const inventarioRef = db.collection('inventario');
    const snapshot = await inventarioRef.get();
    
    if (snapshot.empty) {
      console.log('No hay documentos en el inventario.');
      return res.status(404).send({ message: 'No hay equipos registrados.' });
    }

    const equipos = [];
    snapshot.forEach(doc => {
      // Extrae el ID del documento y los datos
      equipos.push({ id: doc.id, ...doc.data() });
    });
    
    console.log("Equipos consultados con éxito.");
    res.status(200).send(equipos);

  } catch (error) {
    console.error("Error al consultar el inventario: ", error);
    res.status(500).send({ message: "Error al consultar el inventario." });
  }
});

// NUEVA RUTA: Ruta para eliminar un equipo por su ID
app.delete('/api/inventario/:id', async (req, res) => {
  try {
    const id = req.params.id;
    await db.collection('inventario').doc(id).delete();
    console.log("Documento eliminado con ID: ", id);
    res.status(200).send({ message: "Equipo eliminado con éxito." });
  } catch (error) {
    console.error("Error al eliminar el equipo: ", error);
    res.status(500).send({ message: "Error al eliminar el equipo." });
  }
});

app.listen(PORT, () => {
  console.log(`Backend API escuchando en http://localhost:${PORT}`);
});
