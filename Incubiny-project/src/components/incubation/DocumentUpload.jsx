import React, { useState } from 'react';
import axios from 'axios';

const DocumentUpload = ({ documentName, month, projectId, onUpload }) => {
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Vérifier la taille du fichier (max 5MB)
      if (selectedFile.size > 5 * 1024 * 1024) {
        setMessage('❌ Le fichier ne doit pas dépasser 5MB');
        return;
      }
      setFile(selectedFile);
      setMessage('');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage('❌ Veuillez sélectionner un fichier');
      return;
    }

    setUploading(true);
    setMessage('');

    const formData = new FormData();
    formData.append('document', file);
    formData.append('documentName', documentName);
    formData.append('month', month);
    formData.append('projectId', projectId);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/incubation/upload', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setMessage('✅ Document déposé avec succès !');
      if (onUpload) onUpload();
      setFile(null);
      
      // Effacer le message après 3 secondes
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Erreur upload:', error);
      setMessage(error.response?.data?.error || '❌ Erreur lors du dépôt du document');
    } finally {
      setUploading(false);
    }
  };

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    width: '100%'
  };

  const inputStyle = {
    padding: '6px',
    fontSize: '11px',
    border: '1px solid #ddd',
    borderRadius: '4px'
  };

  const buttonStyle = {
    backgroundColor: uploading ? '#999' : '#66aaaf',
    color: 'white',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '4px',
    cursor: uploading ? 'not-allowed' : 'pointer',
    fontSize: '11px',
    fontWeight: '600'
  };

  const messageStyle = {
    fontSize: '11px',
    padding: '4px 8px',
    borderRadius: '4px',
    backgroundColor: message.includes('✅') ? '#d4edda' : '#f8d7da',
    color: message.includes('✅') ? '#155724' : '#721c24',
    textAlign: 'center'
  };

  return (
    <div style={containerStyle}>
      <input
        type="file"
        onChange={handleFileChange}
        style={inputStyle}
        disabled={uploading}
        accept=".pdf,.doc,.docx,.jpg,.png,.xlsx,.xls"
      />
      <button
        onClick={handleUpload}
        disabled={uploading || !file}
        style={buttonStyle}
      >
        {uploading ? 'Envoi...' : '📤 Déposer'}
      </button>
      {message && <div style={messageStyle}>{message}</div>}
    </div>
  );
};

export default DocumentUpload;