const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const dotenv = require('dotenv');
const crypto = require('crypto');
const multer = require('multer');
const path = require('path');
const { sendResetPasswordEmail } = require('./config/email');
const { ObjectId } = require('mongodb');
const { initGridFS, getGridFSBucket, getMongoClient } = require('./config/gridfs');

// Charger les variables d'environnement
dotenv.config();

// Initialiser Express
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Port
const PORT = process.env.PORT || 5000;

// Connexion MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/incubiny')
.then(async () => {
  console.log('✅ Connecté à MongoDB');
  await initGridFS();
})
.catch(err => console.error('❌ Erreur connexion MongoDB:', err));

// ============ MODÈLES ============

// Modèle User
const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  username: { type: String, unique: true, sparse: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'project_holder', 'user'], default: 'user' },
  projectHolderId: { type: String, unique: true, sparse: true },
  dateOfBirth: Date,
  gender: String,
  school: String,
  projectName: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isVerified: { type: Boolean, default: false },
  loginAttempts: { type: Number, default: 0 },
  lockUntil: Date,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  city: { type: String, default: '' },
  country: { type: String, default: '' },
  bio: { type: String, default: '' },
  skills: { type: String, default: '' },
  experience: { type: String, default: '' },
  education: { type: String, default: '' },
  portfolio: { type: String, default: '' },
  linkedin: { type: String, default: '' },
  github: { type: String, default: '' },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

// Modèle Project
const projectSchema = new mongoose.Schema({
  projectHolderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  description: String,
  status: {
    type: String,
    enum: ['idea', 'development', 'presentation', 'validated', 'paused'],
    default: 'idea'
  },
  timeline: [{
    step: String,
    date: Date,
    completed: { type: Boolean, default: false },
    notes: String,
    order: Number
  }],
  documents: [{
    name: String,
    url: String,
    uploadedAt: { type: Date, default: Date.now },
    type: String,
    size: Number,
    originalName: String
  }],
  feedback: [{
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    fromName: String,
    message: String,
    rating: Number,
    createdAt: { type: Date, default: Date.now }
  }],
  technologies: [String],
  teamSize: { type: Number, default: 1 },
  startDate: { type: Date, default: Date.now },
  expectedEndDate: Date
}, { timestamps: true });

const Project = mongoose.model('Project', projectSchema);

// Modèle pour les documents d'incubation
const incubationDocSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  projectName: String,
  month: Number,
  documentName: String,
  fileName: String,
  fileUrl: String,
  status: { type: String, enum: ['pending', 'deposited', 'validated', 'rejected'], default: 'pending' },
  uploadedAt: Date,
  validatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  validatedAt: Date
});

const IncubationDoc = mongoose.model('IncubationDoc', incubationDocSchema);

// Modèle pour les feedbacks d'incubation
const feedbackSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  projectName: String,
  month: { type: Number, required: true },
  feedback: { type: String, required: true },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  adminName: String,
  createdAt: { type: Date, default: Date.now }
});

const IncubationFeedback = mongoose.model('IncubationFeedback', feedbackSchema);

// Modèle Task
const taskSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  projectName: { type: String, required: true },
  holderName: { type: String, required: true },
  holderEmail: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  documents: [{
    fileName: String,
    fileUrl: String,
    uploadedAt: Date,
    fileType: String,
    fileSize: Number
  }],
  status: { 
    type: String, 
    enum: ['pending', 'submitted', 'validated', 'rejected'], 
    default: 'pending' 
  },
  feedback: { type: String, default: '' },
  rejectionReason: { type: String, default: '' },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  newEndDate: { type: Date },
  submittedAt: Date,
  validatedAt: Date,
  validatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

const Task = mongoose.model('Task', taskSchema);

// Modèle Notification
const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['info', 'success', 'warning', 'error'], default: 'info' },
  read: { type: Boolean, default: false },
  link: String,
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
  createdAt: { type: Date, default: Date.now }
});

const Notification = mongoose.model('Notification', notificationSchema);

// ============ MIDDLEWARES ============

// Middleware d'authentification
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) throw new Error();
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) throw new Error();
    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Veuillez vous authentifier' });
  }
};

// Middleware admin
const adminMiddleware = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès non autorisé. Réservé aux administrateurs.' });
  }
  next();
};

// Middleware porteur de projet
const projectHolderMiddleware = (req, res, next) => {
  if (req.user.role !== 'project_holder' && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès non autorisé. Réservé aux porteurs de projet.' });
  }
  next();
};

// Configuration multer pour mémoire
const storageMemory = multer.memoryStorage();
const uploadMemory = multer({ 
  storage: storageMemory, 
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB max
});

// ============ ROUTES D'AUTHENTIFICATION ============

// Inscription
app.post('/register', async (req, res) => {
  try {
    const { firstName, lastName, email, username, password, role } = req.body;
    
    if (role === 'admin') {
      return res.status(403).json({ error: 'Les comptes administrateurs ne peuvent pas être créés via le formulaire' });
    }
    
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ error: 'Email ou nom d\'utilisateur déjà utilisé' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = new User({
      firstName,
      lastName,
      email,
      username: username || undefined,
      password: hashedPassword,
      role: role || 'project_holder',
      isVerified: true
    });
    
    await user.save();
    
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '30d' }
    );
    
    res.status(201).json({
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        username: user.username,
        role: user.role,
        projectHolderId: user.projectHolderId
      }
    });
  } catch (error) {
    console.error('Erreur inscription:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Connexion
app.post('/login', async (req, res) => {
  try {
    const { identifier, password, rememberMe } = req.body;
    
    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }]
    });
    
    if (!user) {
      return res.status(401).json({ error: 'Email/Username ou mot de passe incorrect' });
    }
    
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Email/Username ou mot de passe incorrect' });
    }
    
    const expiresIn = rememberMe ? '30d' : '24h';
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn }
    );
    
    res.json({
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        username: user.username,
        role: user.role,
        projectHolderId: user.projectHolderId
      }
    });
  } catch (error) {
    console.error('Erreur connexion:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Mot de passe oublié
app.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(404).json({ error: 'Email non trouvé' });
    }
    
    const token = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 3600000;
    await user.save();
    
    const emailSent = await sendResetPasswordEmail(email, token);
    
    if (emailSent) {
      res.json({ message: 'Un lien de réinitialisation a été envoyé à votre adresse email' });
    } else {
      console.log(`\n🔐 Lien de réinitialisation pour ${email}:`);
      console.log(`http://localhost:5174/reset-password/${token}\n`);
      res.json({ message: 'Un lien de réinitialisation a été généré (vérifiez la console)' });
    }
  } catch (error) {
    console.error('Erreur forgot password:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Réinitialisation mot de passe
app.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });
    
    if (!user) {
      return res.status(400).json({ error: 'Token invalide ou expiré' });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    
    res.json({ message: 'Mot de passe réinitialisé avec succès' });
  } catch (error) {
    console.error('Erreur reset password:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ============ ROUTES PROFIL ============

// Récupérer le profil
app.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    console.error('Erreur récupération profil:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Mettre à jour le profil
app.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { firstName, lastName, email, username, currentPassword, newPassword } = req.body;
    
    if (email && email !== req.user.email) {
      const existingUser = await User.findOne({ email, _id: { $ne: req.user._id } });
      if (existingUser) {
        return res.status(400).json({ error: 'Cet email est déjà utilisé' });
      }
    }
    
    if (username && username !== req.user.username) {
      const existingUser = await User.findOne({ username, _id: { $ne: req.user._id } });
      if (existingUser) {
        return res.status(400).json({ error: 'Ce nom d\'utilisateur est déjà utilisé' });
      }
    }
    
    if (currentPassword && newPassword) {
      const isValidPassword = await bcrypt.compare(currentPassword, req.user.password);
      if (!isValidPassword) {
        return res.status(400).json({ error: 'Mot de passe actuel incorrect' });
      }
      
      if (newPassword.length < 6) {
        return res.status(400).json({ error: 'Le nouveau mot de passe doit contenir au moins 6 caractères' });
      }
      
      req.user.password = await bcrypt.hash(newPassword, 10);
    }
    
    if (firstName) req.user.firstName = firstName;
    if (lastName) req.user.lastName = lastName;
    if (email) req.user.email = email;
    if (username !== undefined) req.user.username = username || undefined;
    
    await req.user.save();
    
    const updatedUser = await User.findById(req.user._id).select('-password');
    res.json({ message: 'Profil mis à jour avec succès', user: updatedUser });
  } catch (error) {
    console.error('Erreur mise à jour profil:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Supprimer le compte
app.delete('/account', authMiddleware, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user._id);
    res.json({ message: 'Compte supprimé avec succès' });
  } catch (error) {
    console.error('Erreur suppression compte:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ============ ROUTES PROJETS ============

// Récupérer tous les projets
app.get('/api/projects', authMiddleware, async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'admin') {
      query.projectHolderId = req.user._id;
    }
    const projects = await Project.find(query).sort('-createdAt');
    res.json(projects);
  } catch (error) {
    console.error('Erreur récupération projets:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer un projet spécifique
app.get('/api/projects/:id', authMiddleware, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Projet non trouvé' });
    if (req.user.role !== 'admin' && project.projectHolderId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    res.json(project);
  } catch (error) {
    console.error('Erreur récupération projet:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Créer un projet
app.post('/api/projects', authMiddleware, projectHolderMiddleware, async (req, res) => {
  try {
    const { name, description, technologies, teamSize, expectedEndDate } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Le nom du projet est requis' });
    }
    const timeline = [
      { step: 'Définition du projet', order: 1, completed: false },
      { step: 'Recherche et analyse', order: 2, completed: false },
      { step: 'Développement', order: 3, completed: false },
      { step: 'Tests et validation', order: 4, completed: false },
      { step: 'Présentation finale', order: 5, completed: false }
    ];
    const project = new Project({
      projectHolderId: req.user._id,
      name: name.trim(),
      description: description || '',
      technologies: technologies || [],
      teamSize: teamSize || 1,
      expectedEndDate: expectedEndDate || null,
      status: 'idea',
      timeline: timeline,
      startDate: new Date()
    });
    await project.save();
    res.status(201).json(project);
  } catch (error) {
    console.error('Erreur création projet:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Modifier un projet
app.put('/api/projects/:id', authMiddleware, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Projet non trouvé' });
    if (req.user.role !== 'admin' && project.projectHolderId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    const { name, description, status, technologies, teamSize, expectedEndDate } = req.body;
    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (status) project.status = status;
    if (technologies) project.technologies = technologies;
    if (teamSize) project.teamSize = teamSize;
    if (expectedEndDate) project.expectedEndDate = expectedEndDate;
    await project.save();
    res.json(project);
  } catch (error) {
    console.error('Erreur modification projet:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Supprimer un projet
app.delete('/api/projects/:id', authMiddleware, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Projet non trouvé' });
    if (req.user.role !== 'admin' && project.projectHolderId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    await project.deleteOne();
    res.json({ message: 'Projet supprimé avec succès' });
  } catch (error) {
    console.error('Erreur suppression projet:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ============ ROUTES ADMIN ============

// Statistiques admin
app.get('/api/admin/stats', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const totalPorteurs = await User.countDocuments({ role: 'project_holder' });
    const hommes = await User.countDocuments({ role: 'project_holder', gender: 'Homme' });
    const femmes = await User.countDocuments({ role: 'project_holder', gender: 'Femme' });
    const schools = await User.aggregate([
      { $match: { role: 'project_holder', school: { $ne: null, $ne: '' } } },
      { $group: { _id: '$school', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 }
    ]);
    res.json({
      totalPorteurs,
      ratioHommesFemmes: { hommes, femmes },
      ecolePlusRepresentee: schools[0]?._id || 'N/A'
    });
  } catch (error) {
    console.error('Erreur stats:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Liste des porteurs
app.get('/api/admin/project-holders', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const holders = await User.find({ role: 'project_holder' }).select('-password');
    res.json(holders);
  } catch (error) {
    console.error('Erreur récupération porteurs:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Créer un porteur
app.post('/api/admin/project-holders', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { firstName, lastName, email, username, dateOfBirth, gender, school, projectName } = req.body;
    
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ error: 'Email ou nom d\'utilisateur déjà utilisé' });
    }
    
    const birthDate = new Date(dateOfBirth);
    const age = new Date().getFullYear() - birthDate.getFullYear();
    if (age < 18) {
      return res.status(400).json({ error: 'Le porteur doit avoir au moins 18 ans' });
    }
    
    const count = await User.countDocuments({ role: 'project_holder' });
    const projectHolderId = `INC${String(count + 1).padStart(4, '0')}`;
    const generatedPassword = `${firstName}@Projet2025`;
    const hashedPassword = await bcrypt.hash(generatedPassword, 10);
    
    const user = new User({
      firstName,
      lastName,
      email,
      username: username || undefined,
      password: hashedPassword,
      role: 'project_holder',
      projectHolderId,
      dateOfBirth: birthDate,
      gender,
      school,
      projectName,
      createdBy: req.user._id,
      isVerified: true
    });
    
    await user.save();
    
    console.log(`\n🎉 Nouveau porteur créé: ${firstName} ${lastName}`);
    console.log(`ID: ${projectHolderId}`);
    console.log(`Mot de passe: ${generatedPassword}\n`);
    
    res.status(201).json({ message: 'Porteur créé avec succès', password: generatedPassword });
  } catch (error) {
    console.error('Erreur création porteur:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Modifier un porteur
app.put('/api/admin/project-holders/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { firstName, lastName, email, username, school, projectName } = req.body;
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'project_holder') {
      return res.status(404).json({ error: 'Porteur non trouvé' });
    }
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (email) user.email = email;
    if (username) user.username = username;
    if (school) user.school = school;
    if (projectName) user.projectName = projectName;
    await user.save();
    res.json({ message: 'Porteur modifié avec succès' });
  } catch (error) {
    console.error('Erreur modification porteur:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Supprimer un porteur
app.delete('/api/admin/project-holders/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'project_holder') {
      return res.status(404).json({ error: 'Porteur non trouvé' });
    }
    await user.deleteOne();
    res.json({ message: 'Porteur supprimé avec succès' });
  } catch (error) {
    console.error('Erreur suppression porteur:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ============ ROUTES INCUBATION ============

// Récupérer les documents
app.get('/api/incubation/documents', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const docs = await IncubationDoc.find();
    res.json(docs);
  } catch (error) {
    console.error('Erreur récupération documents:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer mes documents
app.get('/api/incubation/my-documents', authMiddleware, async (req, res) => {
  try {
    const docs = await IncubationDoc.find({ projectId: req.user._id });
    res.json(docs);
  } catch (error) {
    console.error('Erreur récupération mes documents:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Upload de document d'incubation
app.post('/api/incubation/upload', authMiddleware, uploadMemory.single('document'), async (req, res) => {
  try {
    const { documentName, month } = req.body;
    const existingDoc = await IncubationDoc.findOne({ projectId: req.user._id, documentName, month });
    if (existingDoc) {
      existingDoc.fileName = req.file.originalname;
      existingDoc.fileUrl = `/uploads/${req.file.filename}`;
      existingDoc.status = 'deposited';
      existingDoc.uploadedAt = new Date();
      await existingDoc.save();
    } else {
      const newDoc = new IncubationDoc({
        projectId: req.user._id,
        projectName: req.user.projectName || `${req.user.firstName} ${req.user.lastName}`,
        month,
        documentName,
        fileName: req.file.originalname,
        fileUrl: `/uploads/${req.file.filename}`,
        status: 'deposited',
        uploadedAt: new Date()
      });
      await newDoc.save();
    }
    res.json({ message: 'Document déposé avec succès' });
  } catch (error) {
    console.error('Erreur upload:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer mes feedbacks d'incubation
app.get('/api/incubation/my-feedbacks', authMiddleware, async (req, res) => {
  try {
    const feedbacks = await IncubationFeedback.find({ projectId: req.user._id });
    res.json(feedbacks);
  } catch (error) {
    console.error('Erreur récupération feedbacks:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Ajouter un feedback (admin)
app.post('/api/incubation/feedback/:projectId/:month', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { projectId, month } = req.params;
    const { feedback } = req.body;
    const project = await User.findById(projectId);
    if (!project) return res.status(404).json({ error: 'Projet non trouvé' });
    const newFeedback = new IncubationFeedback({
      projectId: project._id,
      projectName: project.projectName || `${project.firstName} ${project.lastName}`,
      month: parseInt(month),
      feedback,
      adminId: req.user._id,
      adminName: `${req.user.firstName} ${req.user.lastName}`,
      createdAt: new Date()
    });
    await newFeedback.save();
    res.json({ message: 'Feedback ajouté avec succès' });
  } catch (error) {
    console.error('Erreur ajout feedback:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ============ ROUTES DOCUMENTS GRIDFS ============



// Upload de document avec GridFS
app.post('/api/documents/upload', authMiddleware, uploadMemory.single('document'), async (req, res) => {
  try {
    const { documentName, month, projectId, docType } = req.body;
    const file = req.file;
    
    if (!file) {
      return res.status(400).json({ error: 'Aucun fichier fourni' });
    }
    
    const bucket = await initGridFS();
    if (!bucket) {
      return res.status(500).json({ error: 'GridFS non initialisé' });
    }
    
    const uploadStream = bucket.openUploadStream(file.originalname, {
      metadata: {
        userId: req.user._id.toString(),
        projectId: projectId || req.user._id.toString(),
        month: parseInt(month) || 0,
        docType: docType || documentName,
        originalName: file.originalname,
        mimeType: file.mimetype,
        uploadedAt: new Date(),
        status: 'pending'
      }
    });
    
    uploadStream.end(file.buffer);
    
    const fileId = await new Promise((resolve, reject) => {
      uploadStream.on('finish', () => resolve(uploadStream.id));
      uploadStream.on('error', reject);
    });
    
    const client = getMongoClient();
    const db = client.db();
    await db.collection('documents_metadata').insertOne({
      fileId: fileId,
      filename: file.originalname,
      userId: req.user._id.toString(),
      projectId: projectId || req.user._id.toString(),
      month: parseInt(month) || 0,
      docType: docType || documentName,
      status: 'pending',
      uploadedAt: new Date(),
      size: file.size,
      mimeType: file.mimetype,
      userEmail: req.user.email,
      userName: `${req.user.firstName} ${req.user.lastName}`
    });
    
    const admin = await User.findOne({ role: 'admin' });
    if (admin) {
      const notification = new Notification({
        userId: admin._id,
        title: '📄 Nouveau document',
        message: `${req.user.firstName} ${req.user.lastName} a déposé "${docType || documentName}"`,
        type: 'info',
        link: `/admin/documents/${fileId}`,
        taskId: null
      });
      await notification.save();
    }
    
    res.json({ 
      success: true, 
      fileId: fileId.toString(),
      message: 'Document uploadé avec succès' 
    });
    
  } catch (error) {
    console.error('Erreur upload document:', error);
    res.status(500).json({ error: 'Erreur lors de l\'upload' });
  }
});

// Récupérer les métadonnées des documents
app.get('/api/documents', authMiddleware, async (req, res) => {
  try {
    const client = getMongoClient();
    const db = client.db();
    
    let query = {};
    if (req.user.role !== 'admin') {
      query.userId = req.user._id.toString();
    }
    
    const documents = await db.collection('documents_metadata')
      .find(query)
      .sort({ uploadedAt: -1 })
      .toArray();
    
    res.json(documents);
  } catch (error) {
    console.error('Erreur récupération documents:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Télécharger un document
app.get('/api/documents/:fileId', authMiddleware, async (req, res) => {
  try {
    const { fileId } = req.params;
    const bucket = await initGridFS();
    
    if (!bucket) {
      return res.status(500).json({ error: 'GridFS non initialisé' });
    }
    
    const client = getMongoClient();
    const db = client.db();
    
    const metadata = await db.collection('documents_metadata').findOne({ fileId: new ObjectId(fileId) });
    
    if (!metadata) {
      return res.status(404).json({ error: 'Document non trouvé' });
    }
    
    if (req.user.role !== 'admin' && metadata.userId !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    
    const downloadStream = bucket.openDownloadStream(new ObjectId(fileId));
    
    res.setHeader('Content-Type', metadata.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${metadata.filename}"`);
    
    downloadStream.pipe(res);
    
    downloadStream.on('error', (error) => {
      console.error('Erreur téléchargement:', error);
      res.status(500).json({ error: 'Erreur lors du téléchargement' });
    });
    
  } catch (error) {
    console.error('Erreur téléchargement document:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Valider un document (admin)
app.put('/api/documents/:fileId/validate', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { fileId } = req.params;
    const { status, comment } = req.body;
    
    const client = getMongoClient();
    const db = client.db();
    
    const result = await db.collection('documents_metadata').updateOne(
      { fileId: new ObjectId(fileId) },
      { 
        $set: { 
          status: status,
          validatedBy: req.user._id.toString(),
          validatedAt: new Date(),
          comment: comment || ''
        } 
      }
    );
    
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Document non trouvé' });
    }
    
    const doc = await db.collection('documents_metadata').findOne({ fileId: new ObjectId(fileId) });
    
    const notification = new Notification({
      userId: new mongoose.Types.ObjectId(doc.userId),
      title: status === 'validated' ? '✅ Document validé' : '❌ Document rejeté',
      message: `Votre document "${doc.docType}" a été ${status === 'validated' ? 'validé' : 'rejeté'}. ${comment ? 'Commentaire: ' + comment : ''}`,
      type: status === 'validated' ? 'success' : 'warning',
      link: `/documents/${fileId}`,
      taskId: null
    });
    await notification.save();
    
    res.json({ message: `Document ${status === 'validated' ? 'validé' : 'rejeté'} avec succès` });
    
  } catch (error) {
    console.error('Erreur validation document:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ============ ROUTES TÂCHES ============

// Récupérer toutes les tâches (admin)
app.get('/api/admin/tasks', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const tasks = await Task.find().sort('-createdAt');
    res.json(tasks);
  } catch (error) {
    console.error('Erreur récupération tâches:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer les tâches du porteur
app.get('/api/tasks', authMiddleware, async (req, res) => {
  try {
    const tasks = await Task.find({ projectId: req.user._id }).sort('-createdAt');
    res.json(tasks);
  } catch (error) {
    console.error('Erreur récupération tâches:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Créer une tâche (admin)
app.post('/api/tasks', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { projectId, title, description, startDate, endDate } = req.body;
    
    const project = await User.findById(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Projet non trouvé' });
    }
    
    const task = new Task({
      projectId: project._id,
      projectName: project.projectName || `${project.firstName} ${project.lastName}`,
      holderName: `${project.firstName} ${project.lastName}`,
      holderEmail: project.email,
      title,
      description: description || '',
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      status: 'pending'
    });
    
    await task.save();
    
    const notification = new Notification({
      userId: project._id,
      title: '📋 Nouvelle tâche',
      message: `Une nouvelle tâche "${title}" a été ajoutée. À rendre avant le ${new Date(endDate).toLocaleDateString()}.`,
      type: 'info',
      link: `/tasks/${task._id}`,
      taskId: task._id
    });
    await notification.save();
    
    res.status(201).json(task);
  } catch (error) {
    console.error('Erreur création tâche:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Soumettre une tâche (porteur)
app.post('/api/tasks/:taskId/submit', authMiddleware, uploadMemory.single('document'), async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ error: 'Tâche non trouvée' });
    }
    
    if (task.projectId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Non autorisé' });
    }
    
    if (!req.file) {
      return res.status(400).json({ error: 'Veuillez sélectionner un fichier' });
    }
    
    task.documents.push({
      fileName: req.file.originalname,
      fileUrl: `/uploads/${req.file.filename}`,
      uploadedAt: new Date(),
      fileType: req.file.mimetype,
      fileSize: req.file.size
    });
    
    task.status = 'submitted';
    task.submittedAt = new Date();
    await task.save();
    
    const admin = await User.findOne({ role: 'admin' });
    if (admin) {
      const notification = new Notification({
        userId: admin._id,
        title: '📄 Document soumis',
        message: `${req.user.firstName} ${req.user.lastName} a soumis "${task.title}"`,
        type: 'info',
        link: `/admin/tasks/${task._id}`,
        taskId: task._id
      });
      await notification.save();
    }
    
    res.json({ message: 'Tâche soumise avec succès' });
  } catch (error) {
    console.error('Erreur soumission tâche:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Valider ou rejeter une tâche (admin)
app.put('/api/tasks/:taskId/validate', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { approved, feedback, newEndDate, rejectionReason } = req.body;
    const task = await Task.findById(req.params.taskId);
    if (!task) {
      return res.status(404).json({ error: 'Tâche non trouvée' });
    }
    
    if (approved) {
      task.status = 'validated';
      task.validatedAt = new Date();
      task.validatedBy = req.user._id;
      task.feedback = feedback || '';
      
      const notification = new Notification({
        userId: task.projectId,
        title: '✅ Tâche validée',
        message: `Votre document "${task.title}" a été validé. ${feedback ? 'Feedback: ' + feedback : ''}`,
        type: 'success',
        link: `/tasks/${task._id}`,
        taskId: task._id
      });
      await notification.save();
    } else {
      task.status = 'rejected';
      task.rejectionReason = rejectionReason || '';
      task.feedback = feedback || '';
      
      if (newEndDate) {
        task.newEndDate = new Date(newEndDate);
      }
      
      const notification = new Notification({
        userId: task.projectId,
        title: '❌ Tâche à revoir',
        message: `Votre document "${task.title}" nécessite des modifications. ${rejectionReason ? 'Motif: ' + rejectionReason : ''} ${newEndDate ? 'Nouvelle date limite: ' + new Date(newEndDate).toLocaleDateString() : ''}`,
        type: 'warning',
        link: `/tasks/${task._id}`,
        taskId: task._id
      });
      await notification.save();
    }
    
    await task.save();
    res.json({ message: approved ? 'Tâche validée' : 'Tâche rejetée' });
  } catch (error) {
    console.error('Erreur validation tâche:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ============ ROUTES NOTIFICATIONS ============

// Récupérer les notifications
app.get('/api/notifications', authMiddleware, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id }).sort('-createdAt').limit(50);
    res.json(notifications);
  } catch (error) {
    console.error('Erreur récupération notifications:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Marquer une notification comme lue
app.put('/api/notifications/:id/read', authMiddleware, async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { read: true });
    res.json({ message: 'Notification marquée comme lue' });
  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Compter les notifications non lues
app.get('/api/notifications/unread/count', authMiddleware, async (req, res) => {
  try {
    const count = await Notification.countDocuments({ userId: req.user._id, read: false });
    res.json({ count });
  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ============ DÉMARRAGE DU SERVEUR ============

app.listen(PORT, () => {
  console.log(`\n🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`📊 API disponible sur http://localhost:${PORT}`);
  console.log(`🔧 Environnement: ${process.env.NODE_ENV || 'development'}\n`);
});