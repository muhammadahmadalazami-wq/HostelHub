import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../ProtectedRoute';
import * as AuthContextModule from '../../../context/AuthContext';

vi.mock('../../../context/AuthContext', async () => {
  const actual = await vi.importActual('../../../context/AuthContext');
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

function renderGuarded(authState) {
  AuthContextModule.useAuth.mockReturnValue(authState);
  return render(
    <MemoryRouter initialEntries={['/owner/dashboard']}>
      <Routes>
        <Route path="/owner/login" element={<div>Login Page</div>} />
        <Route path="/unauthorized" element={<div>Unauthorized Page</div>} />
        <Route
          path="/owner/dashboard"
          element={
            <ProtectedRoute allowedRoles={['OWNER']} redirectTo="/owner/login">
              <div>Secret Owner Content</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('redirects unauthenticated users to login', () => {
    renderGuarded({ user: null, isAuthenticated: false, isInitializing: false });
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('redirects wrong role (STUDENT) to unauthorized page', () => {
    renderGuarded({
      user: { id: '1', role: 'STUDENT', status: 'ACTIVE' },
      isAuthenticated: true,
      isInitializing: false,
    });
    expect(screen.getByText('Unauthorized Page')).toBeInTheDocument();
  });

  it('redirects suspended owner to unauthorized page', () => {
    renderGuarded({
      user: { id: '2', role: 'OWNER', status: 'SUSPENDED' },
      isAuthenticated: true,
      isInitializing: false,
    });
    expect(screen.getByText('Unauthorized Page')).toBeInTheDocument();
  });

  it('renders protected content for active OWNER', () => {
    renderGuarded({
      user: { id: '3', role: 'OWNER', status: 'ACTIVE' },
      isAuthenticated: true,
      isInitializing: false,
    });
    expect(screen.getByText('Secret Owner Content')).toBeInTheDocument();
  });
});
