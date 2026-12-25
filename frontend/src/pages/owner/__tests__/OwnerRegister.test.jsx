import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import OwnerRegister from '../OwnerRegister';
import ownerService from '../../../services/ownerService';

vi.mock('../../../services/ownerService', () => ({
  default: {
    register: vi.fn(),
    login: vi.fn(),
  },
}));

function renderRegister() {
  return render(
    <MemoryRouter>
      <OwnerRegister />
    </MemoryRouter>
  );
}

describe('OwnerRegister', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows validation errors for empty form submission', async () => {
    const user = userEvent.setup();
    renderRegister();

    await user.click(screen.getByRole('button', { name: /register as hostel owner/i }));

    expect(await screen.findByText(/full name must be at least 3 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/email address is required/i)).toBeInTheDocument();
    expect(screen.getByText(/phone number is required/i)).toBeInTheDocument();
    expect(screen.getByText(/must accept the terms/i)).toBeInTheDocument();
    expect(ownerService.register).not.toHaveBeenCalled();
  });

  it('validates password strength and confirmation mismatch', async () => {
    const user = userEvent.setup();
    renderRegister();

    await user.type(screen.getByLabelText(/full name/i), 'Ali Hassan');
    await user.type(screen.getByLabelText(/email address/i), 'ali@example.com');
    await user.type(screen.getByLabelText(/phone number/i), '+92 300 1234567');
    await user.type(screen.getByLabelText(/^password$/i), 'weakpass');
    await user.type(screen.getByLabelText(/confirm password/i), 'different');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /register as hostel owner/i }));

    expect(await screen.findByText(/uppercase, lowercase, a number, and a special character/i)).toBeInTheDocument();
    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
    expect(ownerService.register).not.toHaveBeenCalled();
  });

  it('submits valid registration without client-supplied role and shows verification step', async () => {
    const user = userEvent.setup();
    ownerService.register.mockResolvedValue({ success: true, message: 'Registered' });
    renderRegister();

    await user.type(screen.getByLabelText(/full name/i), 'Ali Hassan');
    await user.type(screen.getByLabelText(/email address/i), 'ali@example.com');
    await user.type(screen.getByLabelText(/phone number/i), '+92 300 1234567');
    await user.type(screen.getByLabelText(/^password$/i), 'StrongPass@1');
    await user.type(screen.getByLabelText(/confirm password/i), 'StrongPass@1');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /register as hostel owner/i }));

    await waitFor(() => {
      expect(ownerService.register).toHaveBeenCalledTimes(1);
    });

    const payload = ownerService.register.mock.calls[0][0];
    expect(payload).toEqual({
      fullName: 'Ali Hassan',
      email: 'ali@example.com',
      password: 'StrongPass@1',
      phone: '+92 300 1234567',
      acceptedTerms: true,
    });
    expect(payload).not.toHaveProperty('role');

    expect(await screen.findByRole('heading', { name: /verify your email/i })).toBeInTheDocument();
    expect(screen.getByText('ali@example.com')).toBeInTheDocument();
  });

  it('displays duplicate email error from backend (409)', async () => {
    const user = userEvent.setup();
    ownerService.register.mockRejectedValue({
      success: false,
      status: 409,
      message: 'An account with this email already exists.',
    });
    renderRegister();

    await user.type(screen.getByLabelText(/full name/i), 'Ali Hassan');
    await user.type(screen.getByLabelText(/email address/i), 'ali@example.com');
    await user.type(screen.getByLabelText(/phone number/i), '03001234567');
    await user.type(screen.getByLabelText(/^password$/i), 'StrongPass@1');
    await user.type(screen.getByLabelText(/confirm password/i), 'StrongPass@1');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /register as hostel owner/i }));

    const alerts = await screen.findAllByRole('alert');
    expect(alerts.length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/already exists/i).length).toBeGreaterThanOrEqual(1);
  });
});
