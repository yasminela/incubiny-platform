import React from 'react';

const Logo = ({ size = '40px', variant = 'full', onClick, className }) => {
  const containerStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    cursor: onClick ? 'pointer' : 'default',
    textDecoration: 'none'
  };

  // Icône seule (pour favicon, avatar)
  const IconOnly = () => (
    <img 
      src="/logo.incubiny.png" 
      alt="Incubiny" 
      style={{ 
        width: size, 
        height: size,
        objectFit: 'contain'
      }} 
    />
  );

  // Logo complet avec texte (si vous voulez garder le texte)
  const FullLogo = () => (
    <div style={containerStyle} onClick={onClick}>
      <img 
        src="/logo.incubiny.png" 
        alt="Incubiny" 
        style={{ 
          width: size, 
          height: size,
          objectFit: 'contain'
        }} 
      />
      <div style={{ marginLeft: '12px' }}>
        <div style={{
          fontSize: `calc(${size} * 0.6)`,
          fontWeight: 'bold',
          color: '#2e4e79',
          fontFamily: "'Poppins', 'Montserrat', sans-serif",
          letterSpacing: '-0.5px'
        }}>
          Incubiny
        </div>
        <div style={{
          fontSize: `calc(${size} * 0.2)`,
          color: '#66aaaf',
          fontFamily: "'Poppins', 'Montserrat', sans-serif",
          letterSpacing: '0.5px'
        }}>
          Nurture Ideas, Build Dreams
        </div>
      </div>
    </div>
  );

  if (variant === 'icon') {
    return <IconOnly />;
  }

  return <FullLogo />;
};

export default Logo;