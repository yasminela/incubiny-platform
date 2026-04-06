import React, { useState } from 'react';
import axios from 'axios';

const DocumentViewer = ({ fileId, fileName, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fileUrl, setFileUrl] = useState('');

  React.useEffect(() => {
    const fetchDocument = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`http://localhost:5000/api/documents/${fileId}`, {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        });
        
        const url = URL.createObjectURL(response.data);
        setFileUrl(url);
        setLoading(false);
      } catch (error) {
        console.error('Erreur chargement document:', error);
        setError('Erreur lors du chargement du document');
        setLoading(false);
      }
    };
    
    fetchDocument();
    
    return () => {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
      }
    };
  }, [fileId]);

  const modalStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.8)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000
  };

  const contentStyle = {
    backgroundColor: 'white',
    borderRadius: '12px',
    width: '90%',
    maxWidth: '800px',
    maxHeight: '90vh',
    overflow: 'auto',
    padding: '20px'
  };

  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px',
    paddingBottom: '10px',
    borderBottom: '1px solid #eee'
  };

  const iframeStyle = {
    width: '100%',
    height: '500px',
    border: 'none'
  };

  return (
    <div style={modalStyle} onClick={onClose}>
      <div style={contentStyle} onClick={(e) => e.stopPropagation()}>
        <div style={headerStyle}>
          <h3 style={{ margin: 0 }}>{fileName || 'Document'}</h3>
          <button onClick={onClose} style={{
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            padding: '5px 10px',
            borderRadius: '5px',
            cursor: 'pointer'
          }}>
            ✕
          </button>
        </div>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <div className="spinner"></div>
            <p>Chargement du document...</p>
          </div>
        ) : error ? (
          <div style={{ color: '#dc3545', textAlign: 'center', padding: '50px' }}>
            {error}
          </div>
        ) : (
          <iframe src={fileUrl} style={iframeStyle} title={fileName} />
        )}
      </div>
    </div>
  );
};

export default DocumentViewer;