import React from 'react';

const StartupHeader = ({ 
  title = "Inspiring Tech Startup", 
  subtitle = "Startup Incubator Platform",
  imageUrl = "/img.png"
}) => {
  const containerStyle = {
    position: 'relative',
    width: '100%',
    height: '200px',
    borderRadius: '16px',
    overflow: 'hidden',
    marginBottom: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
  };

  const imageStyle = {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  };

  const overlayStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(135deg, rgba(186,63,98,0.75) 0%, rgba(102,170,175,0.75) 100%)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
    color: 'white',
    padding: '20px'
  };

  const titleStyle = {
    fontSize: '32px',
    fontWeight: 'bold',
    marginBottom: '10px',
    fontFamily: "'Poppins', 'Montserrat', sans-serif",
    textShadow: '2px 2px 4px rgba(0,0,0,0.2)'
  };

  const subtitleStyle = {
    fontSize: '16px',
    opacity: 0.95,
    fontFamily: "'Poppins', 'Montserrat', sans-serif"
  };

  // Vérification de l'image dans la console
  console.log('Image URL:', imageUrl);

  return (
    <div style={containerStyle}>
      <img 
        src={imageUrl} 
        alt="Startup Incubator" 
        style={imageStyle}
        onError={(e) => {
          console.error('❌ Image non trouvée:', imageUrl);
          e.target.style.display = 'none';
        }}
        onLoad={() => console.log('✅ Image chargée:', imageUrl)}
      />
      <div style={overlayStyle}>
        <h1 style={titleStyle}>{title}</h1>
        <p style={subtitleStyle}>{subtitle}</p>
      </div>
    </div>
  );
};

export default StartupHeader;