import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AdminLogin from '../AdminLogin';
import { adminService } from '../../../services/adminService';
import authService from '../../../services/authService';
import { AuthProvider } from '../../../context/AuthContext';

vi.mock('../../../services/adminService', () => ({
  adminService: {
    login: vi.fn(),
  },
  default: {
    login: vi.fn(),
  },
}));

vi.mock('../../../services/authService', () => ({
  default: {
    getCurrentUser: vi.fn(),
    logout: vi.fn().mockResolvedValue({ success: true }),
  },
}));

function renderAdminLogin() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/admin/login']}>
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<div>Admin Dashboard Screen</div>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('AdminLogin', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('does not expose any public admin registration link', () => {
    renderAdminLogin();
    expect(screen.queryByRole('link', { name: /register|sign up|create account/i })).not.toBeInTheDocument();
    expect(screen.getByText(/public admin registration is disabled/i)).toBeInTheDocument();
  });

  it('blocks non-ADMIN (OWNER) accounts from accessing the admin console', async () => {
    const user = userEvent.setup();
    adminService.login.mockResolvedValue({
      success: true,
      data: {
        token: 'owner-token',
        user: { id: 'o-1', email: 'owner@example.com', role: 'OWNER', status: 'ACTIVE' },
      },
    });

    renderAdminLogin();

    await user.type(screen.getByLabelText(/administrator email/i), 'owner@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'StrongPass@1');
    await user.click(screen.getByRole('button', { name: /sign in to admin console/i }));

    expect(await screen.findByText(/restricted to authorized administrators/i)).toBeInTheDocument();
    expect(authService.logout).toHaveBeenCalled();
  });

  it('authenticates ADMIN into dashboard and stores token only in sessionStorage', async () => {
    const user = userEvent.setup();
    adminService.login.mockResolvedValue({
      success: true,
      data: {
        token: 'admin-jwt-xyz',
        user: { id: 'a-1', email: 'admin@hostelhub.pk', role: 'ADMIN', status: 'ACTIVE' },
      },
    });

    renderAdminLogin();

    await user.type(screen.getByLabelText(/administrator email/i), 'admin@hostelhub.pk');
    await user.type(screen.getByLabelText(/^password$/i), 'AdminPass@1');
    await user.click(screen.getByRole('button', { name: /sign in to admin console/i }));

    expect(await screen.findByText('Admin Dashboard Screen')).toBeInTheDocument();
    expect(window.sessionStorage.getItem('hostelhub_auth_token')).toBe('admin-jwt-xyz');
    expect(window.localStorage.getItem('hostelhub_auth_token')).toBeNull();
  });
});
