import app, { connectDB } from '../server.js'

let dbReady = false

export default async function handler(req, res) {
  if (!dbReady) {
    await connectDB()
    dbReady = true
  }

  return app(req, res)
}
