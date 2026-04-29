// Purpose of lib/mongodb.js:
// Create ONE MongoDB connection
// Reuse it everywhere in API routes

// npm i mongodb

import { MongoClient } from 'mongodb'

const uri = process.env.MONGODB_URI

// const options = { 
//   useNewUrlParser: true,
// }

let client
let clientPromise

if (!process.env.MONGODB_URI) {
  throw new Error('Add Mongo URI to .env.local')
}

if (process.env.NODE_ENV === 'development') { 
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri) // client = new MongoClient(uri,options)
    global._mongoClientPromise = client.connect()
  }
  clientPromise = global._mongoClientPromise
} else {
  client = new MongoClient(uri) // client = new MongoClient(uri,options)
  clientPromise = client.connect()
}

export default clientPromise