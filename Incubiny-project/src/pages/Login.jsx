import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Logo from '../components/common/Logo';

const Login = () => {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState({
    identifier: false,
    password: false
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:5000/login', {
        identifier,
        password,
        rememberMe
      });
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      if (response.data.user.role === 'admin') {
        navigate('/admin');
      } else if (response.data.user.role === 'project_holder') {
        navigate('/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Email/Username ou mot de passe incorrect');
    } finally {
      setLoading(false);
    }
  };

  const containerStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#f8f9fa'
  };

  const cardStyle = {
    backgroundColor: 'white',
    borderRadius: '24px',
    padding: '48px 40px',
    width: '100%',
    maxWidth: '450px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.08)'
  };

  const headerStyle = {
    textAlign: 'center',
    marginBottom: '32px'
  };

  const titleStyle = {
    fontSize: '28px',
    fontWeight: '600',
    color: '#2e4e79',
    marginTop: '20px',
    marginBottom: '8px',
    fontFamily: "'Poppins', 'Montserrat', sans-serif"
  };

  const subtitleStyle = {
    fontSize: '14px',
    color: '#8b9eb0',
    fontFamily: "'Poppins', 'Montserrat', sans-serif"
  };

  const formGroupStyle = {
    marginBottom: '20px'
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
    transition: 'all 0.2s',
    fontFamily: "'Poppins', 'Montserrat', sans-serif",
    outline: 'none',
    boxSizing: 'border-box'
  };

  const checkboxStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '24px'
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
    transition: 'all 0.2s',
    fontFamily: "'Poppins', 'Montserrat', sans-serif"
  };

  const errorStyle = {
    backgroundColor: '#fee2e2',
    color: '#ba3f62',
    padding: '12px 16px',
    borderRadius: '12px',
    marginBottom: '24px',
    fontSize: '14px',
    textAlign: 'center',
    fontFamily: "'Poppins', 'Montserrat', sans-serif"
  };

  const linkContainerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '24px',
    fontSize: '14px',
    flexWrap: 'wrap',
    gap: '10px'
  };

  const linkStyle = {
    color: '#66aaaf',
    textDecoration: 'none',
    transition: 'color 0.2s',
    fontFamily: "'Poppins', 'Montserrat', sans-serif"
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={headerStyle}>
          <Logo size="60px" variant="icon" />
          <h1 style={titleStyle}>Connexion</h1>
          <p style={subtitleStyle}>Connectez-vous à votre compte Incubiny</p>
        </div>

        {error && <div style={errorStyle}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={formGroupStyle}>
            <label style={labelStyle}>Email ou nom d'utilisateur</label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              onFocus={() => setIsFocused({...isFocused, identifier: true})}
              onBlur={() => setIsFocused({...isFocused, identifier: false})}
              style={{
                ...inputStyle,
                borderColor: isFocused.identifier ? '#ba3f62' : '#e2e8f0'
              }}
              required
              placeholder="exemple@email.com"
            />
          </div>

          <div style={formGroupStyle}>
            <label style={labelStyle}>Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setIsFocused({...isFocused, password: true})}
              onBlur={() => setIsFocused({...isFocused, password: false})}
              style={{
                ...inputStyle,
                borderColor: isFocused.password ? '#ba3f62' : '#e2e8f0'
              }}
              required
              placeholder="••••••••"
            />
          </div>

          <div style={checkboxStyle}>
            <input
              type="checkbox"
              id="rememberMe"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              style={{
                width: '18px',
                height: '18px',
                cursor: 'pointer',
                accentColor: '#ba3f62'
              }}
            />
            <label htmlFor="rememberMe" style={{ color: '#666', fontSize: '14px', cursor: 'pointer' }}>
              Se souvenir de moi
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={buttonStyle}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#9e3352'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#ba3f62'}
          >
            {loading ? 'Connexion en cours...' : 'Se connecter'}
          </button>

          <div style={linkContainerStyle}>
            <Link to="/forgot-password" style={linkStyle}>
              Mot de passe oublié ?
            </Link>
            <Link to="/signup" style={linkStyle}>
              Pas encore de compte ? S'inscrire
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;