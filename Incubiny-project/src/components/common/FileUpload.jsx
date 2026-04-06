import React, { useState } from 'react';
import axios from 'axios';

const FileUpload = ({ onUpload, accept = ".pdf,.doc,.docx,.jpg,.png", buttonText = "Uploader" }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      alert('Veuillez sélectionner un fichier');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/upload', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setProgress(percentCompleted);
        }
      });
      
      alert('Fichier uploadé avec succès !');
      if (onUpload) onUpload(response.data);
      setFile(null);
      setProgress(0);
    } catch (error) {
      console.error('Erreur upload:', error);
      alert('Erreur lors de l\'upload');
    } finally {
      setUploading(false);
    }
  };

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    padding: '10px',
    border: '2px dashed #ddd',
    borderRadius: '8px',
    backgroundColor: '#f9f9f9'
  };

  const inputStyle = {
    padding: '8px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px'
  };

  const buttonStyle = {
    backgroundColor: '#ba3f62',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: uploading ? 'not-allowed' : 'pointer',
    fontSize: '14px',
    fontWeight: '600'
  };

  const progressStyle = {
    width: '100%',
    height: '6px',
    backgroundColor: '#f0f0f0',
    borderRadius: '3px',
    overflow: 'hidden'
  };

  const progressBarStyle = {
    width: `${progress}%`,
    height: '100%',
    backgroundColor: '#28a745',
    transition: 'width 0.3s'
  };

  return (
    <div style={containerStyle}>
      <input
        type="file"
        onChange={handleFileChange}
        accept={accept}
        disabled={uploading}
        style={inputStyle}
      />
      {uploading && (
        <div style={progressStyle}>
          <div style={progressBarStyle} />
        </div>
      )}
      <button
        onClick={handleUpload}
        disabled={uploading || !file}
        style={buttonStyle}
      >
        {uploading ? `${progress}%` : buttonText}
      </button>
    </div>
  );
};

export default FileUpload;