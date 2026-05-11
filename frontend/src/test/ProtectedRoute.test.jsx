// src/test/ProtectedRoute.test.jsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../hooks/useAuth', () => ({
  useAuth: vi.fn()
}))

import { useAuth } from '../hooks/useAuth'
import ProtectedRoute from '../components/ProtectedRoute'

describe('ProtectedRoute', () => {

  it('прикажува содржина кога е автентициран', () => {
    useAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { roles: ['Inventory-Admin'] }
    })
    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Заштитена содржина</div>
        </ProtectedRoute>
      </MemoryRouter>
    )
    expect(screen.getByText('Заштитена содржина')).toBeTruthy()
  })

  it('не прикажува содржина кога не е автентициран', () => {
    useAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
      user: null
    })
    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Заштитена содржина</div>
        </ProtectedRoute>
      </MemoryRouter>
    )
    expect(screen.queryByText('Заштитена содржина')).toBeFalsy()
  })

  it('не прикажува содржина кога нема соодветна улога', () => {
    useAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { roles: ['Inventory-Employee'] }
    })
    render(
      <MemoryRouter>
        <ProtectedRoute roles={['Inventory-Admin']}>
          <div>Само за Admin</div>
        </ProtectedRoute>
      </MemoryRouter>
    )
    expect(screen.queryByText('Само за Admin')).toBeFalsy()
  })

  it('прикажува loading кога isLoading е true', () => {
    useAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: true,
      user: null
    })
    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Содржина</div>
        </ProtectedRoute>
      </MemoryRouter>
    )
    // Содржината не треба да се прикажува додека вчитуваме
    expect(screen.queryByText('Содржина')).toBeFalsy()
  })

})