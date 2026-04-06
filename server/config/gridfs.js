const { MongoClient, GridFSBucket } = require('mongodb');

let gridFSBucket = null;
let client = null;
let isConnected = false;

const initGridFS = async () => {
  try {
    if (gridFSBucket && isConnected) return gridFSBucket;
    
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/incubiny';
    client = new MongoClient(mongoURI);
    await client.connect();
    isConnected = true;
    
    const db = client.db();
    gridFSBucket = new GridFSBucket(db, { bucketName: 'documents' });
    
    console.log('✅ GridFS initialisé avec succès');
    return gridFSBucket;
  } catch (error) {
    console.error('❌ Erreur initialisation GridFS:', error);
    return null;
  }
};

const getGridFSBucket = () => gridFSBucket;
const getMongoClient = () => client;

module.exports = { initGridFS, getGridFSBucket, getMongoClient };