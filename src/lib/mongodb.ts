import { MongoClient, ObjectId } from 'mongodb';

const uri = process.env.MONGODB_URI!;
const db = process.env.MONGODB_DB!;
const options = {};

const client = new MongoClient(uri, options);
const clientPromise = client.connect();

async function getDb(dbName?: string) {
    const client = await clientPromise;
    return client.db(db || dbName);
}

export {
    getDb,
    ObjectId
}