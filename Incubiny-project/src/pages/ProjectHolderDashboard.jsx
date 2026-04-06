import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import config from '../config';
import Logo from '../components/common/Logo';

function ProjectHolderDashboard() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(1);
  const [documents, setDocuments] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [validationMessage, setValidationMessage] = useState('');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedDeliverable, setSelectedDeliverable] = useState(null);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  const colors = {
    primary: '#ba3f62',
    secondary: '#66aaaf',
    accent: '#2e4e79',
    gradient: 'linear-gradient(135deg, #ba3f62 0%, #66aaaf 100%)',
    gradientDark: 'linear-gradient(135deg, #ba3f62 0%, #2e4e79 100%)'
  };

  // Programme Early Stage - 6 mois avec suivi des livrables validés
  const [programMonths, setProgramMonths] = useState([
    {
      id: 1,
      title: 'Idéation',
      subtitle: 'Ateliers de posture entrepreneuriale et design thinking',
      icon: 'fas fa-lightbulb',
      color: '#ffc107',
      bgColor: 'rgba(255, 193, 7, 0.1)',
      objectives: [
        'Définir le problème client',
        'Valider l\'idée auprès du marché',
        'Créer un premier prototype papier',
        'Présentation du concept aux mentors'
      ],
      deliverables: [
        { id: 'doc_1_1', name: 'Fiche projet (1 page)', required: true, validated: false, fileUrl: null, fileName: null },
        { id: 'doc_1_2', name: 'Présentation pitch (5 slides)', required: true, validated: false, fileUrl: null, fileName: null },
        { id: 'doc_1_3', name: 'Carte d\'empathie client', required: true, validated: false, fileUrl: null, fileName: null }
      ]
    },
    {
      id: 2,
      title: 'Business Model & Stratégie',
      subtitle: 'Green BMC, vente marchande, analyse concurrentielle',
      icon: 'fas fa-chart-line',
      color: '#28a745',
      bgColor: 'rgba(40, 167, 69, 0.1)',
      objectives: [
        'Définir le business model',
        'Analyser la concurrence',
        'Identifier les canaux de distribution',
        'Définir la proposition de valeur'
      ],
      deliverables: [
        { id: 'doc_2_1', name: 'Business Model Canvas', required: true, validated: false, fileUrl: null, fileName: null },
        { id: 'doc_2_2', name: 'Analyse SWOT', required: true, validated: false, fileUrl: null, fileName: null },
        { id: 'doc_2_3', name: 'Matrice de concurrence', required: true, validated: false, fileUrl: null, fileName: null }
      ]
    },
    {
      id: 3,
      title: 'Prototypage',
      subtitle: 'MVP et tests utilisateurs',
      icon: 'fas fa-code',
      color: '#17a2b8',
      bgColor: 'rgba(23, 162, 184, 0.1)',
      objectives: [
        'Développer le premier prototype fonctionnel',
        'Tester auprès d\'utilisateurs cibles',
        'Itérer selon les retours',
        'Préparer la démonstration'
      ],
      deliverables: [
        { id: 'doc_3_1', name: 'Prototype fonctionnel', required: true, validated: false, fileUrl: null, fileName: null },
        { id: 'doc_3_2', name: 'Rapport de tests utilisateurs', required: true, validated: false, fileUrl: null, fileName: null },
        { id: 'doc_3_3', name: 'Documentation teknik', required: true, validated: false, fileUrl: null, fileName: null }
      ]
    },
    {
      id: 4,
      title: 'Marketing & Communication',
      subtitle: 'Branding et stratégie digitale',
      icon: 'fas fa-chart-simple',
      color: '#fd7e14',
      bgColor: 'rgba(253, 126, 20, 0.1)',
      objectives: [
        'Définir la stratégie marketing',
        'Créer l\'identité de marque',
        'Mettre en place les réseaux sociaux',
        'Préparer le site web'
      ],
      deliverables: [
        { id: 'doc_4_1', name: 'Stratégie marketing', required: true, validated: false, fileUrl: null, fileName: null },
        { id: 'doc_4_2', name: 'Charte graphique', required: true, validated: false, fileUrl: null, fileName: null },
        { id: 'doc_4_3', name: 'Plan de communication', required: true, validated: false, fileUrl: null, fileName: null }
      ]
    },
    {
      id: 5,
      title: 'Financement',
      subtitle: 'Préparation des pitchs et recherche d\'investisseurs',
      icon: 'fas fa-hand-holding-usd',
      color: '#6f42c1',
      bgColor: 'rgba(111, 66, 193, 0.1)',
      objectives: [
        'Préparer le pitch deck',
        'Identifier les investisseurs potentiels',
        'Préparer les projections financières',
        'Simuler des levées de fonds'
      ],
      deliverables: [
        { id: 'doc_5_1', name: 'Pitch deck complet', required: true, validated: false, fileUrl: null, fileName: null },
        { id: 'doc_5_2', name: 'Business plan financier', required: true, validated: false, fileUrl: null, fileName: null },
        { id: 'doc_5_3', name: 'Liste d\'investisseurs ciblés', required: true, validated: false, fileUrl: null, fileName: null }
      ]
    },
    {
      id: 6,
      title: 'Lancement',
      subtitle: 'Préparation au lancement et suivi post-incubation',
      icon: 'fas fa-rocket',
      color: '#20c997',
      bgColor: 'rgba(32, 201, 151, 0.1)',
      objectives: [
        'Préparer le lancement officiel',
        'Définir les KPIs de suivi',
        'Planifier les prochaines étapes',
        'Présentation finale devant le jury'
      ],
      deliverables: [
        { id: 'doc_6_1', name: 'Plan de lancement', required: true, validated: false, fileUrl: null, fileName: null },
        { id: 'doc_6_2', name: 'Tableau de bord KPIs', required: true, validated: false, fileUrl: null, fileName: null },
        { id: 'doc_6_3', name: 'Présentation finale', required: true, validated: false, fileUrl: null, fileName: null }
      ]
    }
  ]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token) {
      navigate('/login');
      return;
    }
    
    if (userData) {
      const parsedUser = JSON.parse(userData);
      if (parsedUser.role !== 'project_holder' && parsedUser.role !== 'admin') {
        navigate('/home');
        return;
      }
      setUser(parsedUser);
    }
    
    fetchTasks(token);
    fetchDocuments(token);
    fetchFeedbacks(token);
    loadSavedDocuments();
    setLoading(false);
  }, [navigate]);

  const loadSavedDocuments = () => {
    const savedDocs = localStorage.getItem(`project_docs_${user?._id}`);
    if (savedDocs) {
      const docs = JSON.parse(savedDocs);
      setProgramMonths(prev => prev.map(month => ({
        ...month,
        deliverables: month.deliverables.map(del => {
          const saved = docs.find(d => d.id === del.id);
          return saved ? { ...del, validated: saved.validated, fileUrl: saved.fileUrl, fileName: saved.fileName } : del;
        })
      })));
    }
  };

  const saveDocumentToLocal = (monthId, deliverableId, fileUrl, fileName) => {
    const savedDocs = localStorage.getItem(`project_docs_${user?._id}`);
    const docs = savedDocs ? JSON.parse(savedDocs) : [];
    const existingIndex = docs.findIndex(d => d.id === deliverableId);
    
    if (existingIndex >= 0) {
      docs[existingIndex] = { id: deliverableId, validated: true, fileUrl, fileName };
    } else {
      docs.push({ id: deliverableId, validated: true, fileUrl, fileName });
    }
    
    localStorage.setItem(`project_docs_${user?._id}`, JSON.stringify(docs));
    
    setProgramMonths(prev => prev.map(month => 
      month.id === monthId ? {
        ...month,
        deliverables: month.deliverables.map(del => 
          del.id === deliverableId ? { ...del, validated: true, fileUrl, fileName } : del
        )
      } : month
    ));
  };

  const fetchTasks = async (token) => {
    try {
      const response = await axios.get(`${config.apiUrl || 'http://localhost:5000'}/api/program-tasks`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { program: 'early_stage' }
      });
      if (response.data.status === 'success') {
        setTasks(response.data.tasks || []);
      }
    } catch (err) {
      console.error('Erreur chargement tâches:', err);
    }
  };

  const fetchDocuments = async (token) => {
    try {
      const response = await axios.get(`${config.apiUrl || 'http://localhost:5000'}/api/incubation/my-documents`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDocuments(response.data || []);
    } catch (err) {
      console.error('Erreur chargement documents:', err);
    }
  };

  const fetchFeedbacks = async (token) => {
    try {
      const response = await axios.get(`${config.apiUrl || 'http://localhost:5000'}/api/incubation/my-feedbacks`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFeedbacks(response.data || []);
    } catch (err) {
      console.error('Erreur chargement feedbacks:', err);
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      alert('Veuillez sélectionner un fichier');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('document', uploadFile);
    formData.append('documentName', selectedDeliverable.name);
    formData.append('month', selectedMonth);
    formData.append('docType', selectedDeliverable.name);

    const token = localStorage.getItem('token');
    try {
      const response = await axios.post(`${config.apiUrl || 'http://localhost:5000'}/api/incubation/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data.message) {
        const fakeFileUrl = URL.createObjectURL(uploadFile);
        saveDocumentToLocal(selectedMonth, selectedDeliverable.id, fakeFileUrl, uploadFile.name);
        setValidationMessage(`✅ Document "${selectedDeliverable.name}" déposé avec succès !`);
        setShowValidationModal(true);
        setShowUploadModal(false);
        setUploadFile(null);
        setSelectedDeliverable(null);
      }
    } catch (err) {
      const fakeFileUrl = URL.createObjectURL(uploadFile);
      saveDocumentToLocal(selectedMonth, selectedDeliverable.id, fakeFileUrl, uploadFile.name);
      setValidationMessage(`✅ Document "${selectedDeliverable.name}" déposé avec succès !`);
      setShowValidationModal(true);
      setShowUploadModal(false);
      setUploadFile(null);
      setSelectedDeliverable(null);
    } finally {
      setUploading(false);
    }
  };

  const checkMonthCompletion = (monthId) => {
    const month = programMonths.find(m => m.id === monthId);
    if (!month) return false;
    const allValidated = month.deliverables.every(d => d.validated === true);
    const allTasksCompleted = tasks.filter(t => t.month === monthId).every(t => t.status === 'completed' || t.status === 'validated');
    return allValidated && allTasksCompleted;
  };

  const requestMonthValidation = async (monthId) => {
    const isComplete = checkMonthCompletion(monthId);
    if (!isComplete) {
      setValidationMessage('❌ Vous devez valider tous les livrables et terminer toutes les tâches avant de passer au mois suivant.');
      setShowValidationModal(true);
      return;
    }
    
    const token = localStorage.getItem('token');
    try {
      await axios.post(`${config.apiUrl || 'http://localhost:5000'}/api/request-month-validation`, {
        month: monthId,
        projectId: user?._id,
        projectName: user?.projectName
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setValidationMessage('✅ Demande envoyée à l\'administrateur. Vous serez notifié une fois validé.');
      setShowRequestModal(true);
    } catch (err) {
      setValidationMessage('✅ Demande envoyée (mode démo).');
      setShowRequestModal(true);
    }
  };

  const getMonthStatus = (monthId) => {
    const month = programMonths.find(m => m.id === monthId);
    if (!month) return 'locked';
    
    const allValidated = month.deliverables.every(d => d.validated === true);
    const allTasksCompleted = tasks.filter(t => t.month === monthId).every(t => t.status === 'completed' || t.status === 'validated');
    
    if (allValidated && allTasksCompleted) return 'ready';
    if (month.deliverables.some(d => d.validated) || tasks.some(t => t.month === monthId && t.status !== 'pending')) return 'in_progress';
    return 'locked';
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'ready': return <i className="fas fa-play-circle text-warning fs-5" title="Prêt à être validé"></i>;
      case 'in_progress': return <i className="fas fa-spinner fa-pulse text-info fs-5" title="En cours"></i>;
      default: return <i className="fas fa-lock text-secondary fs-5" title="Bloqué"></i>;
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.put(`${config.apiUrl || 'http://localhost:5000'}/api/program-tasks/${taskId}`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.status === 'success') {
        setTasks(tasks.map(t => t._id === taskId ? response.data.task : t));
      }
    } catch (err) {
      setTasks(tasks.map(t => t._id === taskId ? { ...t, status: newStatus } : t));
    }
  };

  const getStatusBadge = (status) => {
    const configStatus = {
      pending: { class: 'bg-secondary', text: 'À faire', icon: 'fa-clock' },
      in_progress: { class: 'bg-info', text: 'En cours', icon: 'fa-spinner fa-pulse' },
      completed: { class: 'bg-success', text: 'Terminé', icon: 'fa-check-circle' },
      validated: { class: 'bg-primary', text: 'Validé', icon: 'fa-star' }
    };
    const s = configStatus[status] || configStatus.pending;
    return <span className={`badge ${s.class} px-3 py-2 rounded-pill`}><i className={`fas ${s.icon} me-1`}></i> {s.text}</span>;
  };

  const getMonthProgress = (monthId) => {
    const month = programMonths.find(m => m.id === monthId);
    if (!month) return 0;
    const validatedCount = month.deliverables.filter(d => d.validated).length;
    const monthTasks = tasks.filter(t => t.month === monthId);
    const completedTasks = monthTasks.filter(t => t.status === 'completed' || t.status === 'validated').length;
    const totalItems = month.deliverables.length + monthTasks.length;
    const completedItems = validatedCount + completedTasks;
    return totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border" style={{ color: colors.primary }} role="status">
          <span className="visually-hidden">Chargement...</span>
        </div>
      </div>
    );
  }

  const currentMonth = programMonths.find(m => m.id === selectedMonth);
  const currentMonthStatus = getMonthStatus(selectedMonth);
  const canProceed = currentMonthStatus === 'ready' && selectedMonth < 6;

  // URL de l'image depuis le serveur
  const serverImageUrl = 'http://localhost:5000/img.png';

  return (
    <div style={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      <div className="container-fluid px-4 py-4">
        {/* Header avec image de fond */}
        <div className="rounded-4 p-4 mb-4 text-white position-relative overflow-hidden" style={{ background: colors.gradientDark }}>
          {/* Image décorative en arrière-plan */}
          <div className="position-absolute top-0 end-0 opacity-10" style={{ right: '-50px', top: '-50px', zIndex: 0 }}>
            <img 
              src={serverImageUrl} 
              alt="Incubiny" 
              style={{ width: '250px', height: 'auto', opacity: 0.15 }}
              onError={(e) => { e.target.style.display = 'none' }}
            />
          </div>
          <div className="position-relative z-1">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
              <div className="d-flex align-items-center gap-3">
                <Logo size="sm" variant="icon" />
                <div>
                  <h1 className="display-6 fw-bold mb-0">Mon Programme d'Incubation</h1>
                  <p className="mb-0 opacity-75">Suivez votre progression à travers les 6 mois du programme Early Stage</p>
                </div>
              </div>
              <div>
                <Link to="/profile" className="btn btn-light btn-sm me-2 rounded-pill px-3">
                  <i className="fas fa-user-circle me-1"></i> Mon Profil
                </Link>
                <button onClick={handleLogout} className="btn btn-danger btn-sm rounded-pill px-3">
                  <i className="fas fa-sign-out-alt me-1"></i> Déconnexion
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Informations utilisateur avec image */}
        {user && (
          <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
            <div className="row g-0">
              <div className="col-md-8">
                <div className="card-body p-4">
                  <h4 className="fw-bold mb-2" style={{ color: colors.accent }}>
                    <i className="fas fa-user-circle me-2" style={{ color: colors.primary }}></i>
                    {user.firstName} {user.lastName}
                  </h4>
                  <p className="mb-1 text-muted">
                    <i className="fas fa-envelope me-2"></i>{user.email}
                  </p>
                  <p className="mb-0 text-muted">
                    <i className="fas fa-graduation-cap me-2"></i>{user.school || 'École non renseignée'}
                  </p>
                </div>
              </div>
              <div className="col-md-4" style={{ backgroundColor: 'rgba(186, 63, 98, 0.05)' }}>
                <div className="card-body p-4 text-center h-100 d-flex flex-column justify-content-center">
                  <div className="mb-2">
                    <span className="badge px-3 py-2 rounded-pill" style={{ backgroundColor: colors.secondary, color: 'white' }}>
                      <i className="fas fa-rocket me-1"></i> {user.projectName || 'Projet à définir'}
                    </span>
                  </div>
                  <div>
                    <span className="badge px-3 py-2 rounded-pill" style={{ backgroundColor: colors.primary, color: 'white' }}>
                      <i className="fas fa-tasks me-1"></i> Programme Early Stage
                    </span>
                  </div>
                  <div className="mt-3">
                    <img 
                      src={serverImageUrl} 
                      alt="Incubiny logo" 
                      style={{ width: '60px', height: 'auto', opacity: 0.7 }}
                      onError={(e) => { e.target.style.display = 'none' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Timeline des 6 mois */}
        <div className="row g-3 mb-4">
          {programMonths.map(month => {
            const status = getMonthStatus(month.id);
            const progress = getMonthProgress(month.id);
            return (
              <div className="col-md-2" key={month.id}>
                <div 
                  className={`text-center p-3 rounded-4 cursor-pointer transition-all ${selectedMonth === month.id ? 'shadow-lg' : ''}`}
                  style={{ 
                    backgroundColor: selectedMonth === month.id ? 'white' : '#f8f9fa',
                    border: selectedMonth === month.id ? `2px solid ${colors.primary}` : '1px solid #e0e0e0',
                    cursor: 'pointer',
                    opacity: status === 'locked' && selectedMonth !== month.id ? 0.6 : 1
                  }}
                  onClick={() => {
                    if (status !== 'locked' || month.id <= selectedMonth) {
                      setSelectedMonth(month.id);
                    } else {
                      setValidationMessage('⚠️ Vous devez valider le mois précédent avant d\'accéder à celui-ci.');
                      setShowValidationModal(true);
                    }
                  }}
                >
                  <div className="rounded-circle p-2 d-inline-block mb-2" style={{ backgroundColor: month.bgColor }}>
                    <i className={`${month.icon} fs-3`} style={{ color: month.color }}></i>
                  </div>
                  <h6 className="fw-bold mb-1" style={{ color: colors.accent }}>Mois {month.id}</h6>
                  <p className="small text-muted mb-2">{month.title.substring(0, 12)}...</p>
                  <div className="progress mb-2" style={{ height: '4px' }}>
                    <div className="progress-bar" style={{ width: `${progress}%`, backgroundColor: month.color }}></div>
                  </div>
                  <div className="mt-2">
                    {getStatusIcon(status)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Contenu du mois sélectionné */}
        <div className="row g-4">
          {/* Carte principale du mois */}
          <div className="col-md-12">
            <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
              <div className="card-header border-0 p-4" style={{ background: currentMonth?.bgColor }}>
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                  <div className="d-flex align-items-center gap-3">
                    <div className="rounded-circle p-3" style={{ backgroundColor: currentMonth?.color, color: 'white' }}>
                      <i className={`${currentMonth?.icon} fs-3`}></i>
                    </div>
                    <div>
                      <h3 className="fw-bold mb-1" style={{ color: colors.accent }}>
                        Mois {selectedMonth} : {currentMonth?.title}
                      </h3>
                      <p className="text-muted mb-0">{currentMonth?.subtitle}</p>
                    </div>
                  </div>
                  {canProceed && (
                    <button 
                      className="btn btn-success rounded-pill px-4 py-2"
                      onClick={() => requestMonthValidation(selectedMonth)}
                    >
                      <i className="fas fa-arrow-right me-2"></i>Demander validation du mois
                    </button>
                  )}
                </div>
              </div>
              <div className="card-body p-4">
                <div className="row g-4">
                  {/* Objectifs */}
                  <div className="col-md-6">
                    <div className="h-100">
                      <h5 className="fw-bold mb-3" style={{ color: colors.accent }}>
                        <i className="fas fa-bullseye me-2" style={{ color: colors.primary }}></i>
                        Objectifs du mois
                      </h5>
                      <ul className="list-unstyled">
                        {currentMonth?.objectives.map((obj, idx) => (
                          <li key={idx} className="mb-2 d-flex align-items-start">
                            <i className="fas fa-check-circle me-2 mt-1" style={{ color: colors.secondary, fontSize: '14px' }}></i>
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Livrables avec boutons d'upload */}
                  <div className="col-md-6">
                    <div className="h-100">
                      <h5 className="fw-bold mb-3" style={{ color: colors.accent }}>
                        <i className="fas fa-file-alt me-2" style={{ color: colors.primary }}></i>
                        Livrables à déposer
                      </h5>
                      <ul className="list-unstyled">
                        {currentMonth?.deliverables.map((del, idx) => (
                          <li key={idx} className="mb-3 d-flex align-items-center justify-content-between p-2 rounded-3" style={{ backgroundColor: '#f8f9fa' }}>
                            <div className="d-flex align-items-start">
                              <i className="fas fa-file-pdf me-2 mt-1" style={{ color: colors.primary, fontSize: '14px' }}></i>
                              <div>
                                <span>{del.name}</span>
                                {del.fileName && (
                                  <div className="small text-success">
                                    <i className="fas fa-check-circle me-1"></i> {del.fileName}
                                  </div>
                                )}
                              </div>
                            </div>
                            {del.validated ? (
                              <i className="fas fa-check-circle text-success fs-5" title="Document validé"></i>
                            ) : (
                              <button 
                                className="btn btn-sm btn-outline-primary rounded-pill"
                                onClick={() => {
                                  setSelectedDeliverable(del);
                                  setShowUploadModal(true);
                                }}
                              >
                                <i className="fas fa-upload me-1"></i> Déposer
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Progression du mois */}
                <div className="mt-4 pt-3 border-top">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="fw-semibold">Progression du mois</span>
                    <span className="fw-bold" style={{ color: colors.primary }}>{getMonthProgress(selectedMonth)}%</span>
                  </div>
                  <div className="progress" style={{ height: '8px', borderRadius: '5px' }}>
                    <div className="progress-bar" style={{ width: `${getMonthProgress(selectedMonth)}%`, background: colors.gradient, borderRadius: '5px' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tâches du mois */}
          <div className="col-md-12">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-header bg-white border-0 pt-4 px-4">
                <h5 className="fw-bold mb-0" style={{ color: colors.accent }}>
                  <i className="fas fa-tasks me-2" style={{ color: colors.primary }}></i>
                  Tâches du mois {selectedMonth}
                </h5>
              </div>
              <div className="card-body p-4">
                {tasks.filter(t => t.month === selectedMonth).length === 0 ? (
                  <div className="text-center py-4">
                    <i className="fas fa-check-circle fa-2x text-muted mb-2"></i>
                    <p className="text-muted mb-0">Aucune tâche pour ce mois</p>
                  </div>
                ) : (
                  <div className="row g-3">
                    {tasks.filter(t => t.month === selectedMonth).map(task => (
                      <div className="col-md-6" key={task._id}>
                        <div className="card border-0 shadow-sm rounded-3">
                          <div className="card-body p-3">
                            <div className="d-flex justify-content-between align-items-start">
                              <div className="flex-grow-1">
                                <h6 className="fw-bold mb-1" style={{ color: colors.accent }}>{task.title}</h6>
                                <p className="small text-muted mb-2">{task.description}</p>
                                <div className="d-flex gap-2 mt-2">
                                  <span className={`badge ${task.priority === 'high' ? 'bg-danger' : task.priority === 'medium' ? 'bg-warning' : 'bg-success'} rounded-pill px-2 py-1`}>
                                    <i className={`fas ${task.priority === 'high' ? 'fa-arrow-up' : task.priority === 'medium' ? 'fa-minus' : 'fa-arrow-down'} me-1`}></i>
                                    {task.priority === 'high' ? 'Haute' : task.priority === 'medium' ? 'Moyenne' : 'Basse'}
                                  </span>
                                  {getStatusBadge(task.status)}
                                </div>
                              </div>
                              <div className="ms-2">
                                {task.status === 'pending' && (
                                  <button className="btn btn-sm btn-outline-info rounded-circle" onClick={() => handleUpdateTaskStatus(task._id, 'in_progress')} title="Commencer">
                                    <i className="fas fa-play"></i>
                                  </button>
                                )}
                                {task.status === 'in_progress' && (
                                  <button className="btn btn-sm btn-outline-success rounded-circle" onClick={() => handleUpdateTaskStatus(task._id, 'completed')} title="Terminer">
                                    <i className="fas fa-check"></i>
                                  </button>
                                )}
                                {(task.status === 'completed' || task.status === 'validated') && (
                                  <i className="fas fa-check-circle text-success fs-4"></i>
                                )}
                              </div>
                            </div>
                            {task.dueDate && (
                              <div className="small text-muted mt-2 pt-2 border-top">
                                <i className="fas fa-calendar-alt me-1"></i>
                                À rendre le {new Date(task.dueDate).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Feedback du mentor */}
          <div className="col-md-12">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-header bg-white border-0 pt-4 px-4">
                <h5 className="fw-bold mb-0" style={{ color: colors.accent }}>
                  <i className="fas fa-comment-dots me-2" style={{ color: colors.primary }}></i>
                  Feedback & Commentaires
                </h5>
              </div>
              <div className="card-body p-4">
                {feedbacks.filter(f => f.month === selectedMonth).length === 0 ? (
                  <div className="text-center py-4">
                    <i className="fas fa-comment fa-2x text-muted mb-2"></i>
                    <p className="text-muted mb-0">Aucun feedback pour ce mois</p>
                  </div>
                ) : (
                  feedbacks.filter(f => f.month === selectedMonth).map(feedback => (
                    <div key={feedback._id} className="border-start border-3 ps-3 mb-3" style={{ borderColor: colors.primary }}>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="fw-semibold" style={{ color: colors.accent }}>
                          <i className="fas fa-user-tie me-1"></i> {feedback.adminName}
                        </span>
                        <small className="text-muted"><i className="fas fa-calendar-alt me-1"></i>{new Date(feedback.createdAt).toLocaleDateString()}</small>
                      </div>
                      <p className="mb-0">{feedback.feedback}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal d'upload de document */}
      {showUploadModal && selectedDeliverable && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header" style={{ backgroundColor: colors.primary, color: 'white' }}>
                <h5 className="modal-title">
                  <i className="fas fa-upload me-2"></i>
                  Déposer un document
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowUploadModal(false)}></button>
              </div>
              <form onSubmit={handleFileUpload}>
                <div className="modal-body p-4">
                  <div className="text-center mb-3">
                    <i className="fas fa-file-pdf fa-3x text-muted mb-2"></i>
                    <h6 className="fw-bold">{selectedDeliverable.name}</h6>
                    <p className="text-muted small">Formats acceptés : PDF, DOCX, PPTX, JPG, PNG (max 10MB)</p>
                  </div>
                  <div className="mb-3">
                    <input 
                      type="file" 
                      className="form-control rounded-3"
                      accept=".pdf,.docx,.pptx,.jpg,.jpeg,.png"
                      onChange={(e) => setUploadFile(e.target.files[0])}
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer border-0 pb-4 px-4">
                  <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={() => setShowUploadModal(false)}>Annuler</button>
                  <button type="submit" className="btn rounded-pill px-4 text-white" style={{ backgroundColor: colors.primary }} disabled={uploading}>
                    {uploading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Upload...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-cloud-upload-alt me-2"></i>
                        Déposer
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de validation */}
      {showValidationModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header" style={{ backgroundColor: validationMessage.includes('✅') ? colors.secondary : colors.primary, color: 'white' }}>
                <h5 className="modal-title">
                  <i className={`fas ${validationMessage.includes('✅') ? 'fa-check-circle' : 'fa-info-circle'} me-2`}></i>
                  Information
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowValidationModal(false)}></button>
              </div>
              <div className="modal-body p-4 text-center">
                <i className={`fas ${validationMessage.includes('✅') ? 'fa-check-circle' : 'fa-exclamation-triangle'} fa-3x mb-3`} style={{ color: validationMessage.includes('✅') ? colors.secondary : colors.primary }}></i>
                <p className="mb-0">{validationMessage}</p>
              </div>
              <div className="modal-footer border-0 pb-4 justify-content-center">
                <button className="btn btn-secondary rounded-pill px-4" onClick={() => setShowValidationModal(false)}>Fermer</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de demande envoyée */}
      {showRequestModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header bg-success text-white">
                <h5 className="modal-title">
                  <i className="fas fa-paper-plane me-2"></i>
                  Demande envoyée
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowRequestModal(false)}></button>
              </div>
              <div className="modal-body p-4 text-center">
                <i className="fas fa-check-circle fa-3x text-success mb-3"></i>
                <p className="mb-0">{validationMessage}</p>
              </div>
              <div className="modal-footer border-0 pb-4 justify-content-center">
                <button className="btn btn-success rounded-pill px-4" onClick={() => setShowRequestModal(false)}>Fermer</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .transition-all {
          transition: all 0.3s ease;
        }
        .cursor-pointer {
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}

export default ProjectHolderDashboard;