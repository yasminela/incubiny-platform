import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import StartupHeader from '../components/common/StartupHeader';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data);
      setFormData({
        ...formData,
        firstName: response.data.firstName,
        lastName: response.data.lastName,
        email: response.data.email,
        username: response.data.username || ''
      });
      setLoading(false);
    } catch (error) {
      console.error('Erreur chargement profil:', error);
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setMessage({ type: '', text: '' });

    try {
      const token = localStorage.getItem('token');
      const updateData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        username: formData.username
      };

      await axios.put('http://localhost:5000/profile', updateData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMessage({ type: 'success', text: '✅ Profil mis à jour avec succès !' });
      fetchProfile();
      
      const updatedUser = { ...user, ...updateData };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.error || '❌ Erreur lors de la mise à jour' 
      });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } finally {
      setUpdating(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (formData.newPassword !== formData.confirmPassword) {
      setMessage({ type: 'error', text: '❌ Les nouveaux mots de passe ne correspondent pas' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      return;
    }

    if (formData.newPassword.length < 6) {
      setMessage({ type: 'error', text: '❌ Le mot de passe doit contenir au moins 6 caractères' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      return;
    }

    if (!formData.currentPassword) {
      setMessage({ type: 'error', text: '❌ Veuillez entrer votre mot de passe actuel' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      return;
    }

    setUpdating(true);
    setMessage({ type: '', text: '' });

    try {
      const token = localStorage.getItem('token');
      await axios.put('http://localhost:5000/profile', 
        { 
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword 
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({ type: 'success', text: '✅ Mot de passe modifié avec succès !' });
      
      setFormData({
        ...formData,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setShowPasswordForm(false);
      
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.error || '❌ Erreur lors du changement de mot de passe' 
      });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('⚠️ Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete('http://localhost:5000/account', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
      } catch (error) {
        setMessage({ 
          type: 'error', 
          text: error.response?.data?.error || '❌ Erreur lors de la suppression du compte' 
        });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }
    }
  };

  const containerStyle = {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '20px'
  };

  const headerStyle = {
    textAlign: 'center',
    marginBottom: '30px'
  };

  const titleStyle = {
    fontSize: '28px',
    color: '#2e4e79',
    marginBottom: '10px'
  };

  const subtitleStyle = {
    color: '#666'
  };

  const cardStyle = {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '30px',
    marginBottom: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  };

  const cardTitleStyle = {
    fontSize: '20px',
    color: '#2e4e79',
    marginBottom: '20px',
    paddingBottom: '10px',
    borderBottom: '2px solid #f0f0f0',
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  };

  const formGroupStyle = {
    marginBottom: '20px'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    fontWeight: '600',
    color: '#333'
  };

  const inputStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '14px',
    transition: 'border-color 0.2s'
  };

  const buttonStyle = {
    backgroundColor: '#ba3f62',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'background-color 0.2s'
  };

  const deleteButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#dc3545'
  };

  const secondaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#66aaaf'
  };

  const cancelButtonStyle = {
    backgroundColor: '#f0f0f0',
    color: '#666',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600'
  };

  const messageStyle = {
    padding: '12px',
    borderRadius: '6px',
    marginBottom: '20px',
    backgroundColor: message.type === 'success' ? '#d4edda' : '#f8d7da',
    color: message.type === 'success' ? '#155724' : '#721c24',
    border: `1px solid ${message.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`,
    textAlign: 'center'
  };

  const infoTextStyle = {
    fontSize: '13px',
    color: '#66aaaf',
    marginTop: '5px',
    display: 'block'
  };

  const warningTextStyle = {
    fontSize: '13px',
    color: '#dc3545',
    marginTop: '10px',
    textAlign: 'center'
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <div style={{ 
          width: '40px', 
          height: '40px', 
          border: '4px solid #ba3f6220', 
          borderTop: '4px solid #ba3f62', 
          borderRadius: '50%', 
          animation: 'spin 1s linear infinite',
          margin: '0 auto'
        }} />
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
        <p style={{ marginTop: '20px', color: '#666' }}>Chargement du profil...</p>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <StartupHeader 
        title="Inspiring Tech Startup"
        subtitle="Startup Incubator Platform"
      />

      <div style={headerStyle}>
        <h1 style={titleStyle}>Mon Profil</h1>
        <p style={subtitleStyle}>Gérez vos informations personnelles</p>
      </div>

      {message.text && (
        <div style={messageStyle}>
          {message.text}
        </div>
      )}

      <div style={cardStyle}>
        <h2 style={cardTitleStyle}>
          <span>👤</span> Informations personnelles
        </h2>
        
        <form onSubmit={handleUpdateProfile}>
          <div style={formGroupStyle}>
            <label style={labelStyle}>Prénom *</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>

          <div style={formGroupStyle}>
            <label style={labelStyle}>Nom *</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>

          <div style={formGroupStyle}>
            <label style={labelStyle}>Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </div>

          <div style={formGroupStyle}>
            <label style={labelStyle}>Nom d'utilisateur</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              style={inputStyle}
              placeholder="Optionnel"
            />
            <small style={infoTextStyle}>
              💡 Utilisez ce nom pour vous connecter si vous préférez
            </small>
          </div>

          {user?.projectHolderId && (
            <div style={formGroupStyle}>
              <label style={labelStyle}>ID Porteur</label>
              <input
                type="text"
                value={user.projectHolderId}
                disabled
                style={{ ...inputStyle, backgroundColor: '#f5f5f5', cursor: 'not-allowed' }}
              />
              <small style={infoTextStyle}>
                🔑 Votre identifiant unique de porteur de projet
              </small>
            </div>
          )}

          <button
            type="submit"
            disabled={updating}
            style={buttonStyle}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#9e3352'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#ba3f62'}
          >
            {updating ? '⏳ Mise à jour...' : '💾 Mettre à jour le profil'}
          </button>
        </form>
      </div>

      <div style={cardStyle}>
        <h2 style={cardTitleStyle}>
          <span>🔒</span> Sécurité
        </h2>
        
        {!showPasswordForm ? (
          <div>
            <p style={{ color: '#666', marginBottom: '20px' }}>
              Changez votre mot de passe régulièrement pour plus de sécurité.
            </p>
            <button
              onClick={() => setShowPasswordForm(true)}
              style={secondaryButtonStyle}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#559999'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#66aaaf'}
            >
              🔐 Changer le mot de passe
            </button>
          </div>
        ) : (
          <form onSubmit={handleChangePassword}>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Mot de passe actuel *</label>
              <input
                type="password"
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleChange}
                required
                style={inputStyle}
                placeholder="Entrez votre mot de passe actuel"
              />
            </div>

            <div style={formGroupStyle}>
              <label style={labelStyle}>Nouveau mot de passe *</label>
              <input
                type="password"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                required
                style={inputStyle}
                placeholder="Minimum 6 caractères"
              />
              <small style={infoTextStyle}>
                ⚠️ Le mot de passe doit contenir au moins 6 caractères
              </small>
            </div>

            <div style={formGroupStyle}>
              <label style={labelStyle}>Confirmer le nouveau mot de passe *</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                style={inputStyle}
                placeholder="Confirmez votre nouveau mot de passe"
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="submit"
                disabled={updating}
                style={buttonStyle}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#9e3352'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#ba3f62'}
              >
                {updating ? '⏳ Changement...' : '✅ Changer le mot de passe'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPasswordForm(false);
                  setFormData({
                    ...formData,
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                  });
                }}
                style={cancelButtonStyle}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#e0e0e0'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#f0f0f0'}
              >
                Annuler
              </button>
            </div>
          </form>
        )}
      </div>

      <div style={{ ...cardStyle, border: '1px solid #ffcdd2' }}>
        <h2 style={{ ...cardTitleStyle, color: '#dc3545', borderBottomColor: '#ffcdd2' }}>
          <span>⚠️</span> Zone dangereuse
        </h2>
        <p style={{ color: '#666', marginBottom: '20px' }}>
          Une fois votre compte supprimé, toutes vos données seront définitivement perdues.
          Cette action est irréversible.
        </p>
        <button
          onClick={handleDeleteAccount}
          style={deleteButtonStyle}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#c82333'}
          onMouseLeave={(e) => e.target.style.backgroundColor = '#dc3545'}
        >
          🗑️ Supprimer mon compte
        </button>
        <p style={warningTextStyle}>
          ⚠️ Attention : Cette action est définitive
        </p>
      </div>
    </div>
  );
};

export default Profile;