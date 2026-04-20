// src/api/client.js — Substrata API client
// All backend calls go through here. Base URL from VITE_API_URL env var.

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    throw new Error(`API ${res.status}: ${text}`)
  }
  return res.json()
}

// ─── Users ────────────────────────────────────────────────────────────────────

export const getMe         = ()    => request('/api/users/me')
export const getTeam       = ()    => request('/api/users/team')
export const getMyAnalytics = ()   => request('/api/users/me/analytics')

// ─── Pipeline ─────────────────────────────────────────────────────────────────

export const getPipeline   = ()    => request('/api/pipeline')

// ─── Companies ────────────────────────────────────────────────────────────────

export const getCompanies  = (params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v != null)
  ).toString()
  return request(`/api/companies${qs ? `?${qs}` : ''}`)
}

export const getCompany    = (id)  => request(`/api/companies/${id}`)

// ─── Meetings ─────────────────────────────────────────────────────────────────

export const getCalendar   = ()    => request('/api/meetings/calendar')
export const getMeeting    = (id)  => request(`/api/meetings/${id}`)
export const toggleAiCoaching = (id) =>
  request(`/api/meetings/calendar/${id}/ai-coaching`, { method: 'PATCH' })

// ─── Signals ──────────────────────────────────────────────────────────────────

export const getSignals    = ()    => request('/api/signals')
export const getTodaySignals = ()  => request('/api/signals/today')
export const markSignalRead = (id) =>
  request(`/api/signals/${id}/read`, { method: 'PATCH' })
export const markAllRead   = ()    =>
  request('/api/signals/read-all', { method: 'PATCH' })

// ─── Assistant ────────────────────────────────────────────────────────────────

export const getDailySummary = () => request('/api/assistant/summary')
export const sendMessage    = (text) =>
  request('/api/assistant/message', {
    method: 'POST',
    body: JSON.stringify({ text }),
  })
