import React, { useState, useRef, useEffect } from 'react';
import { Plus, X, Edit2, Trash2, Download, User, FileText, Check, Clock } from 'lucide-react';

const UniformMeasurementSystem = () => {
  // Estados principales
  const [currentStep, setCurrentStep] = useState('authorization');
  const [authorization, setAuthorization] = useState({
    empresa: '',
    direccion: '',
    funcionario: '',
    fecha: new Date().toISOString().split('T')[0],
    hora: new Date().toTimeString().slice(0, 5)
  });
  
  const [people, setPeople] = useState([]);
  const [activeTab, setActiveTab] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPerson, setEditingPerson] = useState(null);
  const [showSummary, setShowSummary] = useState(false);

  // Canvas para firma
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Validar autorización
  const validateAuthorization = () => {
    return authorization.empresa && authorization.direccion && authorization.funcionario;
  };

  // Inicializar autorización
  const handleStartMeasurement = () => {
    if (validateAuthorization()) {
      setCurrentStep('measurement');
      addNewPerson();
    }
  };

  // Agregar nueva persona
  const addNewPerson = () => {
    const newId = Date.now().toString();
    const newPerson = {
      id: newId,
      nombre: '',
      cedula: '',
      tallaCamisa: '',
      tallaPantalon: '',
      largoManga: '',
      contornoCintura: '',
      firma: null,
      completado: false,
      fechaCreacion: new Date().toLocaleString()
    };
    
    setPeople(prev => [...prev, newPerson]);
    setActiveTab(newId);
  };

  // Actualizar datos de persona
  const updatePerson = (id, field, value) => {
    setPeople(prev => prev.map(person => 
      person.id === id ? { ...person, [field]: value } : person
    ));
  };

  // Validar si una persona está completa
  const isPersonComplete = (person) => {
    return person.nombre && person.cedula && person.tallaCamisa && 
           person.tallaPantalon && person.largoManga && person.contornoCintura;
  };

  // Eliminar persona
  const deletePerson = (id) => {
    setPeople(prev => {
      const filtered = prev.filter(person => person.id !== id);
      if (activeTab === id && filtered.length > 0) {
        setActiveTab(filtered[filtered.length - 1].id);
      } else if (filtered.length === 0) {
        addNewPerson();
      }
      return filtered;
    });
  };

  // Funciones del canvas de firma
  const startDrawing = (e) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const ctx = canvas.getContext('2d');
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const saveSignature = () => {
    const canvas = canvasRef.current;
    const signatureData = canvas.toDataURL();
    updatePerson(activeTab, 'firma', signatureData);
    updatePerson(activeTab, 'completado', true);
    clearSignature();
  };

  // Editar persona en modal
  const openEditModal = (person) => {
    setEditingPerson({ ...person });
    setShowEditModal(true);
  };

  const saveEdit = () => {
    setPeople(prev => prev.map(person => 
      person.id === editingPerson.id ? editingPerson : person
    ));
    setShowEditModal(false);
    setEditingPerson(null);
  };

  // Exportar datos
  const exportData = () => {
    const data = {
      autorizacion: authorization,
      personas: people,
      fechaExportacion: new Date().toLocaleString(),
      totalPersonas: people.length,
      completadas: people.filter(p => p.completado).length
    };

    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medidas_uniformes_${authorization.empresa}_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Renderizar paso de autorización
  const renderAuthorization = () => (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
        <FileText className="mr-3 text-blue-600" />
        Autorización Inicial
      </h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Empresa Cliente *</label>
          <input
            type="text"
            value={authorization.empresa}
            onChange={(e) => setAuthorization(prev => ({ ...prev, empresa: e.target.value }))}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Nombre de la empresa"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Dirección *</label>
          <input
            type="text"
            value={authorization.direccion}
            onChange={(e) => setAuthorization(prev => ({ ...prev, direccion: e.target.value }))}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Dirección de la empresa"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Funcionario que Atiende *</label>
          <input
            type="text"
            value={authorization.funcionario}
            onChange={(e) => setAuthorization(prev => ({ ...prev, funcionario: e.target.value }))}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Nombre del funcionario"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Fecha</label>
            <input
              type="date"
              value={authorization.fecha}
              onChange={(e) => setAuthorization(prev => ({ ...prev, fecha: e.target.value }))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Hora</label>
            <input
              type="time"
              value={authorization.hora}
              onChange={(e) => setAuthorization(prev => ({ ...prev, hora: e.target.value }))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>
      
      <button
        onClick={handleStartMeasurement}
        disabled={!validateAuthorization()}
        className="w-full mt-6 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center"
      >
        <User className="mr-2" />
        Iniciar Toma de Medidas
      </button>
    </div>
  );

  // Renderizar pestañas
  const renderTabs = () => (
    <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 pb-4">
      {people.map((person, index) => (
        <div
          key={person.id}
          className={`flex items-center px-4 py-2 rounded-t-lg cursor-pointer ${
            activeTab === person.id 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
          onClick={() => setActiveTab(person.id)}
        >
          <span className="mr-2">
            {person.completado ? (
              <Check className="w-4 h-4 text-green-400" />
            ) : (
              <Clock className="w-4 h-4" />
            )}
          </span>
          <span className="text-sm font-medium">
            {person.nombre || `Persona ${index + 1}`}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              deletePerson(person.id);
            }}
            className="ml-2 hover:bg-red-500 hover:text-white rounded-full p-1"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ))}
      
      <button
        onClick={addNewPerson}
        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-t-lg hover:bg-green-700"
      >
        <Plus className="w-4 h-4 mr-1" />
        Agregar
      </button>
    </div>
  );

  // Renderizar formulario de medidas
  const renderMeasurementForm = () => {
    const activePerson = people.find(p => p.id === activeTab);
    if (!activePerson) return null;

    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-6">
          Datos de la Persona
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nombre Completo *</label>
            <input
              type="text"
              value={activePerson.nombre}
              onChange={(e) => updatePerson(activeTab, 'nombre', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Nombre completo"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Cédula *</label>
            <input
              type="text"
              value={activePerson.cedula}
              onChange={(e) => updatePerson(activeTab, 'cedula', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Número de cédula"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Talla Camisa *</label>
            <select
              value={activePerson.tallaCamisa}
              onChange={(e) => updatePerson(activeTab, 'tallaCamisa', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Seleccionar talla</option>
              {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(size => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Talla Pantalón *</label>
            <select
              value={activePerson.tallaPantalon}
              onChange={(e) => updatePerson(activeTab, 'tallaPantalon', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Seleccionar talla</option>
              {Array.from({ length: 15 }, (_, i) => 28 + i).map(size => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Largo de Manga (cm) *</label>
            <input
              type="number"
              value={activePerson.largoManga}
              onChange={(e) => updatePerson(activeTab, 'largoManga', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Largo en centímetros"
              min="0"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Contorno de Cintura (cm) *</label>
            <input
              type="number"
              value={activePerson.contornoCintura}
              onChange={(e) => updatePerson(activeTab, 'contornoCintura', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Contorno en centímetros"
              min="0"
            />
          </div>
        </div>

        {/* Sección de firma */}
        {isPersonComplete(activePerson) && !activePerson.completado && (
          <div className="mt-8 border-t pt-6">
            <h4 className="text-lg font-bold text-gray-800 mb-4">Firma de Conformidad</h4>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
              <canvas
                ref={canvasRef}
                width={600}
                height={200}
                className="border border-gray-300 rounded bg-white cursor-crosshair w-full"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
              />
              <div className="flex gap-4 mt-4">
                <button
                  onClick={clearSignature}
                  className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  Limpiar Firma
                </button>
                <button
                  onClick={saveSignature}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  Confirmar y Guardar
                </button>
              </div>
            </div>
          </div>
        )}

        {activePerson.completado && (
          <div className="mt-6 p-4 bg-green-100 border border-green-300 rounded-lg">
            <div className="flex items-center">
              <Check className="w-5 h-5 text-green-600 mr-2" />
              <span className="text-green-800 font-medium">
                Medidas completadas y firmadas
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Renderizar resumen
  const renderSummary = () => (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-gray-800">Resumen de Medidas</h3>
        <div className="flex gap-3">
          <button
            onClick={() => setShowSummary(false)}
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            Volver a Medición
          </button>
          <button
            onClick={exportData}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar Datos
          </button>
        </div>
      </div>

      <div className="mb-4 p-4 bg-gray-100 rounded-lg">
        <h4 className="font-bold text-gray-800 mb-2">Información General</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div><strong>Empresa:</strong> {authorization.empresa}</div>
          <div><strong>Funcionario:</strong> {authorization.funcionario}</div>
          <div><strong>Total Personas:</strong> {people.length}</div>
          <div><strong>Completadas:</strong> {people.filter(p => p.completado).length}</div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-auto border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 px-4 py-2 text-left">Estado</th>
              <th className="border border-gray-300 px-4 py-2 text-left">Nombre</th>
              <th className="border border-gray-300 px-4 py-2 text-left">Cédula</th>
              <th className="border border-gray-300 px-4 py-2 text-left">T. Camisa</th>
              <th className="border border-gray-300 px-4 py-2 text-left">T. Pantalón</th>
              <th className="border border-gray-300 px-4 py-2 text-left">L. Manga</th>
              <th className="border border-gray-300 px-4 py-2 text-left">C. Cintura</th>
              <th className="border border-gray-300 px-4 py-2 text-left">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {people.map((person) => (
              <tr key={person.id} className={person.completado ? 'bg-green-50' : 'bg-yellow-50'}>
                <td className="border border-gray-300 px-4 py-2">
                  {person.completado ? (
                    <Check className="w-5 h-5 text-green-600" />
                  ) : (
                    <Clock className="w-5 h-5 text-yellow-600" />
                  )}
                </td>
                <td className="border border-gray-300 px-4 py-2">{person.nombre || 'Sin nombre'}</td>
                <td className="border border-gray-300 px-4 py-2">{person.cedula || 'Sin cédula'}</td>
                <td className="border border-gray-300 px-4 py-2">{person.tallaCamisa || '-'}</td>
                <td className="border border-gray-300 px-4 py-2">{person.tallaPantalon || '-'}</td>
                <td className="border border-gray-300 px-4 py-2">{person.largoManga ? `${person.largoManga} cm` : '-'}</td>
                <td className="border border-gray-300 px-4 py-2">{person.contornoCintura ? `${person.contornoCintura} cm` : '-'}</td>
                <td className="border border-gray-300 px-4 py-2">
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(person)}
                      className="p-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                      title="Editar"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deletePerson(person.id)}
                      className="p-1 bg-red-600 text-white rounded hover:bg-red-700"
                      title="Eliminar"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // Modal de edición
  const renderEditModal = () => {
    if (!showEditModal || !editingPerson) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-screen overflow-y-auto">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Editar Datos</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nombre Completo</label>
              <input
                type="text"
                value={editingPerson.nombre}
                onChange={(e) => setEditingPerson(prev => ({ ...prev, nombre: e.target.value }))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cédula</label>
              <input
                type="text"
                value={editingPerson.cedula}
                onChange={(e) => setEditingPerson(prev => ({ ...prev, cedula: e.target.value }))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Talla Camisa</label>
              <select
                value={editingPerson.tallaCamisa}
                onChange={(e) => setEditingPerson(prev => ({ ...prev, tallaCamisa: e.target.value }))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Seleccionar talla</option>
                {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(size => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Talla Pantalón</label>
              <select
                value={editingPerson.tallaPantalon}
                onChange={(e) => setEditingPerson(prev => ({ ...prev, tallaPantalon: e.target.value }))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Seleccionar talla</option>
                {Array.from({ length: 15 }, (_, i) => 28 + i).map(size => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Largo de Manga (cm)</label>
              <input
                type="number"
                value={editingPerson.largoManga}
                onChange={(e) => setEditingPerson(prev => ({ ...prev, largoManga: e.target.value }))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                min="0"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Contorno de Cintura (cm)</label>
              <input
                type="number"
                value={editingPerson.contornoCintura}
                onChange={(e) => setEditingPerson(prev => ({ ...prev, contornoCintura: e.target.value }))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                min="0"
              />
            </div>
          </div>
          
          <div className="flex gap-4 mt-6">
            <button
              onClick={saveEdit}
              className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Guardar Cambios
            </button>
            <button
              onClick={() => {
                setShowEditModal(false);
                setEditingPerson(null);
              }}
              className="px-6 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">
          Sistema de Toma de Medidas de Uniformes
        </h1>

        {currentStep === 'authorization' && renderAuthorization()}
        
        {currentStep === 'measurement' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <div className="text-sm text-gray-600">
                <strong>Empresa:</strong> {authorization.empresa} | 
                <strong> Funcionario:</strong> {authorization.funcionario}
              </div>
              <button
                onClick={() => setShowSummary(!showSummary)}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                {showSummary ? 'Volver a Medición' : 'Ver Resumen'}
              </button>
            </div>

            {!showSummary ? (
              <div>
                {renderTabs()}
                {renderMeasurementForm()}
              </div>
            ) : (
              renderSummary()
            )}
          </div>
        )}

        {renderEditModal()}
      </div>
    </div>
  );
};

export default UniformMeasurementSystem;
