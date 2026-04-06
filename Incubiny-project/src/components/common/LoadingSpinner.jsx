import React from 'react';

const LoadingSpinner = ({ size = '40px', color = '#ba3f62' }) => {
  const spinnerStyle = {
    width: size,
    height: size,
    border: `4px solid ${color}20`,
    borderTop: `4px solid ${color}`,
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  };

  return (
    <>
      <div style={spinnerStyle}></div>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};

export default LoadingSpinner;
