const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const path = require('path');

// Charger les variables d'environnement
dotenv.config({ path: path.join(__dirname, '../.env') });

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
  sessions: [{
    token: String,
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

async function createAdmin() {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/incubiny');
    console.log('✅ Connecté à MongoDB');

    // Vérifier si l'admin existe déjà
    const existingAdmin = await User.findOne({ role: 'admin' });
    
    if (existingAdmin) {
      console.log('✅ Un compte administrateur existe déjà :');
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Nom: ${existingAdmin.firstName} ${existingAdmin.lastName}`);
      process.exit(0);
    }

    // Créer le compte admin
    const hashedPassword = await bcrypt.hash('Admin123!', 10);
    
    const admin = new User({
      firstName: 'Admin',
      lastName: 'Incubiny',
      email: 'admin@incubiny.com',
      username: 'admin',
      password: hashedPassword,
      role: 'admin',
      isVerified: true
    });

    await admin.save();
    
    console.log('\n🎉 Compte administrateur créé avec succès !');
    console.log('=====================================');
    console.log('📧 Email: admin@incubiny.com');
    console.log('🔑 Mot de passe: Admin123!');
    console.log('👤 Nom d\'utilisateur: admin');
    console.log('=====================================\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de la création du compte admin:', error);
    process.exit(1);
  }
}

createAdmin();
