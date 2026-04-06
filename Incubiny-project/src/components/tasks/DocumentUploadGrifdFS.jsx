import React, { useState } from 'react';
import axios from 'axios';

const DocumentUploadGridFS = ({ documentName, month, projectId, onUpload }) => {
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.size > 10 * 1024 * 1024) {
        setMessage('❌ Le fichier ne doit pas dépasser 10MB');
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
    formData.append('docType', documentName);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/documents/upload', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setMessage('✅ Document déposé avec succès !');
      if (onUpload) onUpload();
      setFile(null);
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Erreur upload:', error);
      setMessage(error.response?.data?.error || '❌ Erreur lors du dépôt du document');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
      <input
        type="file"
        onChange={handleFileChange}
        style={{ padding: '6px', fontSize: '11px', border: '1px solid #ddd', borderRadius: '4px' }}
        disabled={uploading}
        accept=".pdf,.doc,.docx,.jpg,.png,.xlsx,.xls"
      />
      <button
        onClick={handleUpload}
        disabled={uploading || !file}
        style={{
          backgroundColor: uploading ? '#999' : '#66aaaf',
          color: 'white',
          border: 'none',
          padding: '6px 12px',
          borderRadius: '4px',
          cursor: uploading ? 'not-allowed' : 'pointer',
          fontSize: '11px',
          fontWeight: '600'
        }}
      >
        {uploading ? 'Envoi...' : '📤 Déposer'}
      </button>
      {message && (
        <div style={{
          fontSize: '11px',
          padding: '4px 8px',
          borderRadius: '4px',
          backgroundColor: message.includes('✅') ? '#d4edda' : '#f8d7da',
          color: message.includes('✅') ? '#155724' : '#721c24',
          textAlign: 'center'
        }}>
          {message}
        </div>
      )}
    </div>
  );
};

export default DocumentUploadGridFS;