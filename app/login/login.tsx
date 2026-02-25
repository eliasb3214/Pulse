'use client'
import { useState } from 'react'

/**
 * Email/password login form (client-side demo flow).
 */
export function LogInPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      console.log(res)
      if (!res.ok)
        throw new Error('Log in failed')
      else 
        setError(`Login Successful! Welcome ${email}!`)
      
    } catch (err) {
      console.log(err)
      setError('Wrong Credentials')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <main className="w-full max-w-sm">
        <h1 className="text-xl font-semibold">Log in</h1>
        <form className="mt-4 flex flex-col gap-3" onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>
          <input className="border border-white rounded-sm" id="email" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />

          <label htmlFor="password">Password</label>
          <input className="border border-white rounded-sm" id="password" name="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="**********" required />

          <button className="border border-white" type="submit">Log in</button>
          <p className="font-semibold">{error}</p>
        </form>
      </main>
    </div>
  );
}
