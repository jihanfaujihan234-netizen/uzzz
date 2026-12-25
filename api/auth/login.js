import { handleAdminLogin } from '../../server/adminAuth.js'

export default async function handler(req, res) {
  await handleAdminLogin(req, res, process.env)
}
