import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const NotificationBell = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const [notifRes, countRes] = await Promise.all([
        axios.get('http://localhost:5000/api/notifications', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/notifications/unread/count', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setNotifications(notifRes.data);
      setUnreadCount(countRes.data.count);
    } catch (error) {
      console.error('Erreur chargement notifications:', error);
    }
  };

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markAsRead(notification._id);
    }
    
    // Naviguer vers la page appropriée selon le lien
    if (notification.link) {
      if (notification.link.startsWith('/admin')) {
        navigate('/admin');
      } else if (notification.link.startsWith('/dashboard')) {
        navigate('/dashboard');
      } else if (notification.link.startsWith('/tasks')) {
        navigate('/dashboard?tab=tasks');
      } else {
        navigate(notification.link);
      }
    }
    setShowDropdown(false);
  };

  const getIconByType = (type) => {
    switch(type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      default: return '🔔';
    }
  };

  const getBgColorByType = (type) => {
    switch(type) {
      case 'success': return '#d4edda';
      case 'warning': return '#fff3cd';
      case 'error': return '#f8d7da';
      default: return '#e3f2fd';
    }
  };

  const bellStyle = {
    position: 'relative',
    cursor: 'pointer',
    padding: '8px',
    borderRadius: '50%',
    transition: 'background-color 0.2s',
    fontSize: '20px'
  };

  const badgeStyle = {
    position: 'absolute',
    top: '-5px',
    right: '-5px',
    backgroundColor: '#ba3f62',
    color: 'white',
    borderRadius: '50%',
    width: '20px',
    height: '20px',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold'
  };

  const dropdownStyle = {
    position: 'absolute',
    top: '45px',
    right: '0',
    width: '380px',
    maxHeight: '450px',
    overflowY: 'auto',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    zIndex: 1000
  };

  const notificationItemStyle = (notif) => ({
    padding: '12px 16px',
    borderBottom: '1px solid #f0f0f0',
    backgroundColor: notif.read ? 'white' : getBgColorByType(notif.type),
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  });

  return (
    <div style={{ position: 'relative' }}>
      <div 
        style={bellStyle}
        onClick={() => setShowDropdown(!showDropdown)}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f0f0f0'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        🔔
        {unreadCount > 0 && <span style={badgeStyle}>{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </div>

      {showDropdown && (
        <div style={dropdownStyle}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #e0e0e0', fontWeight: 'bold', backgroundColor: '#f9f9f9' }}>
            Notifications
            {unreadCount > 0 && (
              <span style={{ marginLeft: '8px', fontSize: '12px', color: '#ba3f62' }}>
                ({unreadCount} non lue{unreadCount > 1 ? 's' : ''})
              </span>
            )}
          </div>
          {notifications.length === 0 ? (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: '#999' }}>
              🔔 Aucune notification
            </div>
          ) : (
            notifications.map(notif => (
              <div 
                key={notif._id} 
                style={notificationItemStyle(notif)}
                onClick={() => handleNotificationClick(notif)}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = notif.read ? 'white' : getBgColorByType(notif.type)}
              >
                <div style={{ display: 'flex', gap: '12px' }}>
                  <span style={{ fontSize: '20px' }}>{getIconByType(notif.type)}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: notif.read ? 'normal' : 'bold', marginBottom: '4px' }}>
                      {notif.title}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                      {notif.message}
                    </div>
                    <div style={{ fontSize: '10px', color: '#999' }}>
                      {new Date(notif.createdAt).toLocaleString()}
                    </div>
                  </div>
                  {!notif.read && (
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ba3f62', marginTop: '8px' }} />
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;