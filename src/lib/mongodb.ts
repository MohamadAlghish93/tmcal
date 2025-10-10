import { MongoClient } from 'mongodb';

if (!process.env.MONGODB_URI) {
  throw new Error('Please add your Mongo URI to .env.local');
}

const uri = process.env.MONGODB_URI;
const options = {};

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

/**
 * Custom function to connect and catch errors
 */
async function connectWithCatch(client: MongoClient) {
  try {
    client.on('error', (err) => {
      console.error('MongoDB client runtime error:', err);
    });
    client.on('close', () => {
      console.error('MongoDB client connection closed');
    });

    await client.connect();
    return client;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
}

// For development, use a single global promise
if (process.env.NODE_ENV === 'development') {
  let globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri, options);
    globalWithMongo._mongoClientPromise = connectWithCatch(client);
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  client = new MongoClient(uri, options);
  clientPromise = connectWithCatch(client);
}

export default clientPromise;

