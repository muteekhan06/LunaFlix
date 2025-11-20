/** Client helper to set session cookie by POSTing the Supabase access token to the server */
export async function setSessionOnServer(accessToken: string) {
  const res = await fetch('/api/auth/callback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ access_token: accessToken })
  })
  return res.json()
}

export async function clearSession() {
  const res = await fetch('/api/auth/logout', { method: 'POST' })
  return res.json()
}

export default { setSessionOnServer, clearSession }
