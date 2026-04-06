import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import StartupHeader from '../components/common/StartupHeader';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/forgot-password', { email });
      setMessage(response.data.message);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de l\'envoi');
      setMessage('');
    } finally {
      setLoading(false);
    }
  };

  const containerStyle = {
    minHeight: '100vh',
    backgroundColor: '#f8f9fa',
    padding: '20px'
  };

  const cardStyle = {
    maxWidth: '450px',
    margin: '40px auto',
    backgroundColor: 'white',
    borderRadius: '24px',
    padding: '40px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.08)'
  };

  const titleStyle = {
    fontSize: '28px',
    fontWeight: '600',
    color: '#2e4e79',
    marginBottom: '10px',
    textAlign: 'center',
    fontFamily: "'Poppins', 'Montserrat', sans-serif"
  };

  const subtitleStyle = {
    fontSize: '14px',
    color: '#8b9eb0',
    textAlign: 'center',
    marginBottom: '30px',
    fontFamily: "'Poppins', 'Montserrat', sans-serif"
  };

  const formGroupStyle = {
    marginBottom: '24px'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    fontWeight: '500',
    color: '#2e4e79',
    fontSize: '14px',
    fontFamily: "'Poppins', 'Montserrat', sans-serif"
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    border: '1.5px solid #e2e8f0',
    borderRadius: '12px',
    fontSize: '15px',
    fontFamily: "'Poppins', 'Montserrat', sans-serif",
    outline: 'none',
    transition: 'border-color 0.2s',
    boxSizing: 'border-box'
  };

  const buttonStyle = {
    width: '100%',
    backgroundColor: '#ba3f62',
    color: 'white',
    border: 'none',
    padding: '14px',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    fontFamily: "'Poppins', 'Montserrat', sans-serif"
  };

  const messageStyle = (type) => ({
    padding: '12px 16px',
    borderRadius: '12px',
    marginBottom: '24px',
    fontSize: '14px',
    textAlign: 'center',
    backgroundColor: type === 'success' ? '#d4edda' : '#fee2e2',
    color: type === 'success' ? '#155724' : '#ba3f62',
    border: `1px solid ${type === 'success' ? '#c3e6cb' : '#f5c6cb'}`
  });

  const linkStyle = {
    display: 'block',
    textAlign: 'center',
    marginTop: '24px',
    color: '#66aaaf',
    textDecoration: 'none',
    fontFamily: "'Poppins', 'Montserrat', sans-serif",
    fontSize: '14px'
  };

  return (
    <div style={containerStyle}>
      <StartupHeader 
        title="Inspiring Tech Startup"
        subtitle="Startup Incubator Platform"
      />

      <div style={cardStyle}>
        <h1 style={titleStyle}>Mot de passe oublié</h1>
        <p style={subtitleStyle}>Entrez votre email pour recevoir un lien de réinitialisation</p>

        {message && <div style={messageStyle('success')}>{message}</div>}
        {error && <div style={messageStyle('error')}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={formGroupStyle}>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              placeholder="votre@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle}
              onFocus={(e) => e.target.style.borderColor = '#ba3f62'}
              onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={buttonStyle}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#9e3352'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#ba3f62'}
          >
            {loading ? 'Envoi en cours...' : 'Envoyer le lien'}
          </button>
        </form>

        <Link to="/login" style={linkStyle}>
          Retour à la connexion
        </Link>
      </div>
    </div>
  );
};

export default ForgotPassword;