import { handleAdminLogout } from '../../server/adminAuth.js'

export default function handler(req, res) {
  handleAdminLogout(req, res)
}
