import mongoose from 'mongoose';

export default async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Lipseste variabila de mediu MONGODB_URI.');
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
}
