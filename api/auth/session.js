import { handleAdminSession } from '../../server/adminAuth.js'

export default function handler(req, res) {
  handleAdminSession(req, res, process.env)
}
