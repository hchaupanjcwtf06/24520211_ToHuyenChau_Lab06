import mongoose from 'mongoose';

let connection: Promise<typeof mongoose> | null = null;
let currentUri: string | null = null;
export function connectDatabase(uri: string) {
  if (!uri) throw new Error('Configure MONGODB_URI on the server.');
  if (connection && currentUri !== uri) throw new Error('A shared database connection already targets another URI.');
  if (!connection) {
    currentUri = uri;
    connection = mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 }).catch(error => {
      connection = null; currentUri = null; throw error;
    });
  }
  return connection;
}
export async function disconnectDatabase() {
  await mongoose.disconnect(); connection = null; currentUri = null;
}
