import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import OwnerLogin from '../OwnerLogin';
import authService from '../../../services/authService';
import { ownerService } from '../../../services/ownerService';
import { AuthProvider } from '../../../context/AuthContext';

vi.mock('../../../services/ownerService', () => ({
  ownerService: {
    login: vi.fn(),
    register: vi.fn(),
  },
  default: {
    login: vi.fn(),
    register: vi.fn(),
  },
}));

vi.mock('../../../services/authService', () => ({
  default: {
    getCurrentUser: vi.fn(),
    forgotPassword: vi.fn(),
    resendVerificationEmail: vi.fn(),
    logout: vi.fn().mockResolvedValue({ success: true }),
  },
}));

function renderLogin() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/owner/login']}>
        <Routes>
          <Route path="/owner/login" element={<OwnerLogin />} />
          <Route path="/owner/dashboard" element={<div>Owner Dashboard Screen</div>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('OwnerLogin', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('toggles password visibility control', async () => {
    const user = userEvent.setup();
    renderLogin();

    const passwordInput = screen.getByLabelText(/^password$/i);
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: /hide password/i }));
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('redirects verified owner to dashboard on valid login', async () => {
    const user = userEvent.setup();
    ownerService.login.mockResolvedValue({
      success: true,
      data: {
        token: 'jwt-token-123',
        user: {
          id: 'u1',
          fullName: 'Ali Hassan',
          email: 'ali@example.com',
          role: 'OWNER',
          status: 'ACTIVE',
          emailVerified: true,
        },
      },
    });

    renderLogin();

    await user.type(screen.getByLabelText(/email address/i), 'ali@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'StrongPass@1');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    expect(await screen.findByText('Owner Dashboard Screen')).toBeInTheDocument();
  });

  it('blocks non-OWNER accounts from entering the owner portal', async () => {
    const user = userEvent.setup();
    ownerService.login.mockResolvedValue({
      success: true,
      data: {
        token: 'student-token',
        user: {
          id: 's1',
          email: 'student@example.com',
          role: 'STUDENT',
          status: 'ACTIVE',
        },
      },
    });

    renderLogin();

    await user.type(screen.getByLabelText(/email address/i), 'student@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'StrongPass@1');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    expect(await screen.findByText(/for hostel owners only/i)).toBeInTheDocument();
    expect(authService.logout).toHaveBeenCalled();
  });

  it('shows unverified email notice and allows resending verification email', async () => {
    const user = userEvent.setup();
    ownerService.login.mockRejectedValue({
      success: false,
      status: 403,
      code: 'EMAIL_NOT_VERIFIED',
      message: 'Please verify your email address.',
    });
    authService.resendVerificationEmail.mockResolvedValue({ success: true });

    renderLogin();

    await user.type(screen.getByLabelText(/email address/i), 'unverified@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'StrongPass@1');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    expect(await screen.findByText(/email not verified/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /resend verification email/i }));

    await waitFor(() => {
      expect(authService.resendVerificationEmail).toHaveBeenCalledWith('unverified@example.com');
    });
  });

  it('submits forgot password request', async () => {
    const user = userEvent.setup();
    authService.forgotPassword.mockResolvedValue({ success: true });

    renderLogin();

    await user.click(screen.getByRole('button', { name: /forgot password/i }));
    await user.type(screen.getByLabelText(/email address/i), 'ali@example.com');
    await user.click(screen.getByRole('button', { name: /send reset link/i }));

    await waitFor(() => {
      expect(authService.forgotPassword).toHaveBeenCalledWith('ali@example.com');
    });
    expect(await screen.findByText(/password reset link has been sent/i)).toBeInTheDocument();
  });
});
