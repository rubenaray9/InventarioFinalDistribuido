import React, { useState } from 'react';

// Define el estado inicial del formulario con todos los campos vacíos
const initialState = {
  tipo: '',
  marca: '',
  modelo: '',
  numeroSerie: '',
  procesadorModelo: '',
  procesadorVelocidad: '',
  ram: '',
  discoDuroCapacidad: '',
  discoDuroMarca: '',
  unidadCdDvdrw: '',
  regulador: '',
  monitorMarca: '',
  monitorModelo: '',
  monitorNumeroSerie: '',
  tecladoMarca: '',
  tecladoNumeroSerie: '',
  mouseMarca: '',
  mouseNumeroSerie: '',
  parlanteMarca: '',
  parlanteNumeroSerie: '',
};

function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [formData, setFormData] = useState(initialState);
  const [statusMessage, setStatusMessage] = useState('');
  const [loginError, setLoginError] = useState('');
  const [equipos, setEquipos] = useState([]);
  const [editingItemId, setEditingItemId] = useState(null);
  const [reportData, setReportData] = useState({});

  const handleLogin = (e) => {
    e.preventDefault();
    const username = e.target.elements.username.value;
    const password = e.target.elements.password.value;

    if (username === 'admin' && password === '123') {
      setCurrentPage('menu');
      setLoginError('');
    } else {
      setLoginError('Usuario o contraseña incorrectos.');
    }
  };

  const handleLogout = () => {
    setCurrentPage('login');
  };

  const handleConsultar = async () => {
    setStatusMessage('Consultando equipos...');
    try {
      const response = await fetch('http://localhost:3000/api/inventario');
      if (response.ok) {
        const data = await response.json();
        setEquipos(data);
        setStatusMessage(`Se encontraron ${data.length} equipos.`);
      } else {
        const errorData = await response.json();
        setStatusMessage('Error al consultar los equipos: ' + errorData.message);
        setEquipos([]);
      }
    } catch (error) {
      console.error('Error al conectar con la API:', error);
      setStatusMessage('Error al conectar con la API.');
      setEquipos([]);
    }
    setTimeout(() => {
      setStatusMessage('');
    }, 3000);
  };

  const handleEdit = (equipo) => {
    setEditingItemId(equipo.id);
    setFormData({
      tipo: equipo.tipo || '',
      marca: equipo.marca || '',
      modelo: equipo.modelo || '',
      numeroSerie: equipo.numeroSerie || '',
      procesadorModelo: equipo.procesadorModelo || '',
      procesadorVelocidad: equipo.procesadorVelocidad || '',
      ram: equipo.ram || '',
      discoDuroCapacidad: equipo.discoDuroCapacidad || '',
      discoDuroMarca: equipo.discoDuroMarca || '',
      unidadCdDvdrw: equipo.unidadCdDvdrw || '',
      regulador: equipo.regulador || '',
      monitorMarca: equipo.monitorMarca || '',
      monitorModelo: equipo.monitorModelo || '',
      monitorNumeroSerie: equipo.monitorNumeroSerie || '',
      tecladoMarca: equipo.tecladoMarca || '',
      tecladoNumeroSerie: equipo.tecladoNumeroSerie || '',
      mouseMarca: equipo.mouseMarca || '',
      mouseNumeroSerie: equipo.mouseNumeroSerie || '',
      parlanteMarca: equipo.parlanteMarca || '',
      parlanteNumeroSerie: equipo.parlanteNumeroSerie || '',
    });
    setCurrentPage('addItem');
  };

  const handleDelete = async (equipoId) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este equipo?')) {
      setStatusMessage('Eliminando equipo...');
      try {
        const response = await fetch(`http://localhost:3000/api/inventario/${equipoId}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          const data = await response.json();
          console.log('Respuesta del servidor:', data.message);
          setStatusMessage('Equipo eliminado con éxito.');
          handleConsultar(); // Refrescar la lista
        } else {
          const errorData = await response.json();
          console.error('Error al eliminar el equipo:', errorData.message);
          setStatusMessage('Error al eliminar el equipo: ' + errorData.message);
        }
      } catch (error) {
        console.error('Error al conectar con la API:', error);
        setStatusMessage('Error al conectar con la API.');
      }
      setTimeout(() => {
        setStatusMessage('');
      }, 3000);
    }
  };

  const handleReportes = async () => {
    setStatusMessage('Generando reporte...');
    try {
      const response = await fetch('http://localhost:3000/api/inventario');
      if (response.ok) {
        const data = await response.json();
        const report = data.reduce((acc, equipo) => {
          const tipo = equipo.tipo || 'Sin especificar';
          acc[tipo] = (acc[tipo] || 0) + 1;
          return acc;
        }, {});
        setReportData(report);
        setStatusMessage('Reporte generado con éxito.');
      } else {
        const errorData = await response.json();
        setStatusMessage('Error al generar el reporte: ' + errorData.message);
        setReportData({});
      }
    } catch (error) {
      console.error('Error al conectar con la API:', error);
      setStatusMessage('Error al conectar con la API.');
      setReportData({});
    }
    setTimeout(() => {
      setStatusMessage('');
    }, 3000);
  };

  const handleMenuClick = (page) => {
    setCurrentPage(page);
    if (page === 'modificar') {
      handleConsultar();
    } else if (page === 'reportes') {
      handleReportes();
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSave = async () => {
    setStatusMessage('Guardando...');
    let url = 'http://localhost:3000/api/inventario';
    let method = 'POST';

    if (editingItemId) {
      url = `${url}/${editingItemId}`;
      method = 'PUT';
    }

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Respuesta del servidor:', data.message);
        setStatusMessage(editingItemId ? 'Equipo actualizado con éxito!' : 'Equipo guardado con éxito!');
        setFormData(initialState);
        setEditingItemId(null);
      } else {
        const errorData = await response.json();
        console.error('Error al guardar/actualizar el equipo:', errorData.message);
        setStatusMessage('Error al guardar/actualizar el equipo: ' + errorData.message);
      }
    } catch (error) {
      console.error('Error al conectar con la API:', error);
      setStatusMessage('Error al conectar con la API.');
    }

    setTimeout(() => {
      setStatusMessage('');
    }, 3000);
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'login':
        return (
          <div className="login-container">
            <h1>Inventario Informático</h1>
            {loginError && <div className="error-message">{loginError}</div>}
            <form onSubmit={handleLogin}>
              <input type="text" name="username" placeholder="Usuario" required />
              <input type="password" name="password" placeholder="Contraseña" required />
              <button type="submit">Iniciar Sesión</button>
            </form>
          </div>
        );
      case 'menu':
        return (
          <div className="menu-container">
            <h1>Menú Principal</h1>
            <button onClick={() => handleMenuClick('addItem')}>Ingresar Equipo</button>
            <button onClick={() => handleMenuClick('modificar')}>Modificar Equipos</button>
            <button onClick={() => handleMenuClick('reportes')}>Reportes</button>
            <button onClick={handleLogout} className="logout-button">Cerrar Sesión</button>
          </div>
        );
      case 'addItem':
        return (
          <div className="inventory-app-container">
            <h1>{editingItemId ? 'Modificación de Equipo' : 'Ingreso de Equipo'}</h1>
            {statusMessage && <div className="status-message">{statusMessage}</div>}
            <div className="add-item-form">
              <div className="form-section-header">HARDWARE</div>
              <div className="form-section">
                <div className="form-row">
                  <div className="form-field">
                    <label>TIPO:</label>
                    <div className="radio-group radio-group-spaced">
                      <label><input type="radio" name="tipo" value="escritorio" checked={formData.tipo === 'escritorio'} onChange={handleChange} /> ESCRITORIO</label>
                      <label><input type="radio" name="tipo" value="laptop" checked={formData.tipo === 'laptop'} onChange={handleChange} /> LAPTOP</label>
                      <label><input type="radio" name="tipo" value="allInOne" checked={formData.tipo === 'allInOne'} onChange={handleChange} /> ALL IN ONE</label>
                    </div>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label>MARCA:</label>
                    <input type="text" name="marca" value={formData.marca} onChange={handleChange} />
                  </div>
                  <div className="form-field">
                    <label>MODELO:</label>
                    <input type="text" name="modelo" value={formData.modelo} onChange={handleChange} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label>N° DE SERIE:</label>
                    <input type="text" name="numeroSerie" value={formData.numeroSerie} onChange={handleChange} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label>PROCESADOR:</label>
                    <div className="input-group input-group-parts">
                      <label className="input-label-small">MODELO:</label>
                      <input type="text" name="procesadorModelo" value={formData.procesadorModelo} onChange={handleChange} />
                      <label className="input-label-small">VELOCIDAD:</label>
                      <input type="text" name="procesadorVelocidad" value={formData.procesadorVelocidad} onChange={handleChange} />
                    </div>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label>RAM:</label>
                    <input type="text" name="ram" value={formData.ram} onChange={handleChange} className="input-small" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label>DISCO DURO:</label>
                    <div className="input-group input-group-parts">
                      <label className="input-label-small">CAPACIDAD:</label>
                      <input type="text" name="discoDuroCapacidad" value={formData.discoDuroCapacidad} onChange={handleChange} />
                      <label className="input-label-small">MARCA:</label>
                      <input type="text" name="discoDuroMarca" value={formData.discoDuroMarca} onChange={handleChange} />
                    </div>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label>UNIDAD CD/DVDRW:</label>
                    <div className="radio-group">
                      <label><input type="radio" name="unidadCdDvdrw" value="si" checked={formData.unidadCdDvdrw === 'si'} onChange={handleChange} /> SI</label>
                      <label><input type="radio" name="unidadCdDvdrw" value="no" checked={formData.unidadCdDvdrw === 'no'} onChange={handleChange} /> NO</label>
                    </div>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label>REGULADOR:</label>
                    <div className="radio-group">
                      <label><input type="radio" name="regulador" value="si" checked={formData.regulador === 'si'} onChange={handleChange} /> SI</label>
                      <label><input type="radio" name="regulador" value="no" checked={formData.regulador === 'no'} onChange={handleChange} /> NO</label>
                    </div>
                  </div>
                </div>
              </div>
              <div className="form-section-header">PARTES</div>
              <div className="form-section">
                <div className="form-row">
                  <div className="form-field">
                    <label>MONITOR:</label>
                    <div className="input-group input-group-parts">
                      <label className="input-label-small">MARCA:</label>
                      <input type="text" name="monitorMarca" value={formData.monitorMarca} onChange={handleChange} />
                      <label className="input-label-small">MODELO:</label>
                      <input type="text" name="monitorModelo" value={formData.monitorModelo} onChange={handleChange} />
                      <label className="input-label-small">N° SERIE:</label>
                      <input type="text" name="monitorNumeroSerie" value={formData.monitorNumeroSerie} onChange={handleChange} />
                    </div>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label>TECLADO:</label>
                    <div className="input-group input-group-parts">
                      <label className="input-label-small">MARCA:</label>
                      <input type="text" name="tecladoMarca" value={formData.tecladoMarca} onChange={handleChange} />
                      <label className="input-label-small">N° SERIE:</label>
                      <input type="text" name="tecladoNumeroSerie" value={formData.tecladoNumeroSerie} onChange={handleChange} />
                    </div>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label>MOUSE:</label>
                    <div className="input-group input-group-parts">
                      <label className="input-label-small">MARCA:</label>
                      <input type="text" name="mouseMarca" value={formData.mouseMarca} onChange={handleChange} />
                      <label className="input-label-small">N° SERIE:</label>
                      <input type="text" name="mouseNumeroSerie" value={formData.mouseNumeroSerie} onChange={handleChange} />
                    </div>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label>PARLANTE:</label>
                    <div className="input-group input-group-parts">
                      <label className="input-label-small">MARCA:</label>
                      <input type="text" name="parlanteMarca" value={formData.parlanteMarca} onChange={handleChange} />
                      <label className="input-label-small">N° SERIE:</label>
                      <input type="text" name="parlanteNumeroSerie" value={formData.parlanteNumeroSerie} onChange={handleChange} />
                    </div>
                  </div>
                </div>
              </div>
              <button onClick={handleSave}>{editingItemId ? 'Guardar Cambios' : 'Guardar'}</button>
            </div>
            <div className="button-group">
              <button onClick={() => {
                setCurrentPage('menu');
                setEditingItemId(null);
                setFormData(initialState);
              }} className="back-button">Volver</button>
              <button onClick={handleLogout} className="logout-button">Cerrar Sesión</button>
            </div>
          </div>
        );
      case 'modificar':
        return (
          <div className="consultar-container">
            <h1>Gestión de Equipos</h1>
            {statusMessage && <div className="status-message">{statusMessage}</div>}
            {equipos.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Tipo</th>
                    <th>Marca</th>
                    <th>Modelo</th>
                    <th>N° de Serie</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {equipos.map(equipo => (
                    <tr key={equipo.id}>
                      <td>{equipo.tipo}</td>
                      <td>{equipo.marca}</td>
                      <td>{equipo.modelo}</td>
                      <td>{equipo.numeroSerie}</td>
                      <td>
                        <button onClick={() => handleEdit(equipo)} className="edit-button">Editar</button>
                        <button onClick={() => handleDelete(equipo.id)} className="delete-button">Eliminar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div>No hay equipos registrados.</div>
            )}
            <div className="button-group">
              <button onClick={() => setCurrentPage('menu')} className="back-button">Volver</button>
              <button onClick={handleLogout} className="logout-button">Cerrar Sesión</button>
            </div>
          </div>
        );
      case 'reportes':
        return (
          <div className="reportes-container">
            <h1>Reporte de Inventario</h1>
            {statusMessage && <div className="status-message">{statusMessage}</div>}
            {Object.keys(reportData).length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Tipo de Equipo</th>
                    <th>Cantidad</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(reportData).map(([tipo, cantidad]) => (
                    <tr key={tipo}>
                      <td>{tipo}</td>
                      <td>{cantidad}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div>No hay datos para generar el reporte.</div>
            )}
            <div className="button-group">
              <button onClick={() => setCurrentPage('menu')} className="back-button">Volver</button>
              <button onClick={handleLogout} className="logout-button">Cerrar Sesión</button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="App">
      <style>
        {`
          body {
            font-family: Arial, sans-serif;
            background-color: #333;
            margin: 0;
            padding: 20px;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
          }
          
          .App {
            width: 100%;
            max-width: 1200px;
            background-color: #333;
            color: #fff;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);
            text-align: center;
          }
          
          h1 {
            color: #fff;
            margin-bottom: 20px;
          }
          
          .login-container, .menu-container {
            max-width: 400px;
            margin: 0 auto;
          }
          
          .login-container form {
            display: flex;
            flex-direction: column;
            gap: 15px;
          }
          
          input[type="text"], input[type="password"] {
            padding: 12px;
            border: 1px solid #555;
            background-color: #444;
            color: #fff;
            border-radius: 5px;
            font-size: 16px;
            width: 100%;
            box-sizing: border-box;
          }
          
          input[type="text"]::placeholder, input[type="password"]::placeholder {
            color: #aaa;
          }
          
          button {
            padding: 12px 20px;
            background-color: #007bff;
            color: white;
            border: none;
            border-radius: 5px;
            font-size: 16px;
            cursor: pointer;
            transition: background-color 0.3s ease;
            width: 100%;
            margin-bottom: 10px;
          }
          
          button:hover {
            background-color: #0056b3;
          }
          
          .menu-container {
            display: flex;
            flex-direction: column;
            align-items: center; /* Centrar horizontalmente los elementos hijos */
          }
          
          .menu-container button {
            margin-bottom: 15px;
            width: 250px;
            background-color: #383c44;
            color: white;
            border: 1px solid #555;
          }

          .menu-container .logout-button {
            width: 250px;
            background-color: #dc3545;
          }
          
          .menu-container .logout-button:hover {
            background-color: #c82333;
          }
          
          .add-item-form {
            text-align: left;
            border: 2px solid #555;
            border-radius: 8px;
            padding: 20px;
          }
          
          .form-section-header {
            background-color: #555;
            color: #fff;
            padding: 10px;
            text-align: center;
            font-weight: bold;
            font-size: 1.2em;
            margin: 30px -20px 20px -20px;
            border-top-left-radius: 6px;
            border-top-right-radius: 6px;
          }
          
          .form-section {
            padding: 0 20px;
          }
          
          .form-row {
            display: flex;
            align-items: center;
            padding: 10px 0;
            border-bottom: 1px solid #555;
            gap: 20px;
          }
          
          .form-row:last-child {
            border-bottom: none;
          }
          
          .form-field {
            display: flex;
            align-items: center;
            gap: 10px;
            flex-grow: 1;
          }
          
          .form-field > label {
            font-weight: bold;
            color: #ccc;
            min-width: 150px;
            text-align: left;
          }
          
          .form-field input[type="text"] {
            flex-grow: 1;
            padding: 8px;
            background-color: #444;
            border: 1px solid #666;
            color: #fff;
          }

          .input-small {
            max-width: 150px;
          }
          
          .radio-group {
            display: flex;
            align-items: center;
            gap: 15px;
          }

          .radio-group-spaced {
            justify-content: space-around;
            width: 100%;
          }
          
          .radio-group label {
            min-width: auto;
          }
          
          .input-group {
            display: flex;
            align-items: center;
            flex-grow: 1;
            gap: 10px;
          }

          .input-group-parts {
            flex-wrap: wrap;
          }
          
          .input-label-small {
            min-width: 60px;
            text-align: left;
          }
          
          .input-group input {
            flex-grow: 1;
          }
          
          .button-group {
            display: flex;
            justify-content: space-between;
            margin-top: 30px;
          }
          
          .button-group .back-button, .button-group .logout-button {
            width: 48%; 
            margin-bottom: 0;
          }
          
          .back-button {
            background-color: #6c757d;
          }
          
          .back-button:hover {
            background-color: #5a6268;
          }
          
          .logout-button {
            background-color: #dc3545;
          }
          
          .logout-button:hover {
            background-color: #c82333;
          }
          
          .status-message {
            background-color: #28a745;
            color: white;
            padding: 10px 15px;
            border-radius: 5px;
            margin-bottom: 20px;
            text-align: center;
            font-weight: bold;
          }
          
          .error-message {
            background-color: #dc3545;
            color: white;
            padding: 10px 15px;
            border-radius: 5px;
            margin-bottom: 20px;
            text-align: center;
            font-weight: bold;
          }
          
          .consultar-container, .reportes-container {
            text-align: center;
            padding: 20px;
          }
          .consultar-container h1, .reportes-container h1 {
            margin-bottom: 20px;
          }
          .consultar-container table, .reportes-container table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
            color: #fff;
          }
          .consultar-container th, .consultar-container td, .reportes-container th, .reportes-container td {
            border: 1px solid #555;
            padding: 10px;
            text-align: left;
          }
          .consultar-container th, .reportes-container th {
            background-color: #555;
          }
          .consultar-container tr:nth-child(even), .reportes-container tr:nth-child(even) {
            background-color: #444;
          }

          .edit-button {
            background-color: #ffc107;
            color: #333;
            width: auto;
            margin: 0;
            padding: 8px 12px;
          }

          .edit-button:hover {
            background-color: #e0a800;
          }

          .delete-button {
            background-color: #dc3545;
            color: white;
            width: auto;
            margin: 0 0 0 5px;
            padding: 8px 12px;
          }

          .delete-button:hover {
            background-color: #c82333;
          }
        `}
      </style>
      {renderContent()}
    </div>
  );
}

export default App;