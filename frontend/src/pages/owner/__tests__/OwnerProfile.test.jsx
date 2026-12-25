import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OwnerProfile from '../OwnerProfile';
import ownerService from '../../../services/ownerService';
import * as AuthContextModule from '../../../context/AuthContext';

vi.mock('../../../services/ownerService', () => ({
  default: {
    getProfile: vi.fn(),
    updateProfile: vi.fn(),
  },
}));

vi.mock('../../../context/AuthContext', async () => {
  const actual = await vi.importActual('../../../context/AuthContext');
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

describe('OwnerProfile', () => {
  const setUser = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    AuthContextModule.useAuth.mockReturnValue({
      user: {
        id: 'owner-1',
        fullName: 'Ali Hassan',
        email: 'ali@example.com',
        role: 'OWNER',
        emailVerified: true,
      },
      setUser,
    });
  });

  it('loads profile and updates only permitted fields without sending role or verification status', async () => {
    const user = userEvent.setup();
    ownerService.getProfile.mockResolvedValue({
      success: true,
      data: {
        fullName: 'Ali Hassan',
        email: 'ali@example.com',
        phone: '+92 300 1234567',
        address: 'Sector F-10, Islamabad',
        role: 'OWNER',
        emailVerified: true,
        ownerProfile: { verificationStatus: 'PENDING' },
      },
    });
    ownerService.updateProfile.mockResolvedValue({
      success: true,
      message: 'Profile updated successfully.',
      data: {
        fullName: 'Ali Raza',
        phone: '+92 300 1234567',
        address: 'Sector G-11, Islamabad',
      },
    });

    render(<OwnerProfile />);

    const nameInput = await screen.findByLabelText(/full name/i);
    expect(screen.getByLabelText(/email address/i)).toBeDisabled();

    await user.clear(nameInput);
    await user.type(nameInput, 'Ali Raza');
    const addressInput = screen.getByLabelText(/business \/ contact address/i);
    await user.clear(addressInput);
    await user.type(addressInput, 'Sector G-11, Islamabad');

    await user.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(ownerService.updateProfile).toHaveBeenCalledTimes(1);
    });

    const payload = ownerService.updateProfile.mock.calls[0][0];
    expect(payload).toEqual({
      fullName: 'Ali Raza',
      phone: '+92 300 1234567',
      address: 'Sector G-11, Islamabad',
    });
    expect(payload).not.toHaveProperty('role');
    expect(payload).not.toHaveProperty('verificationStatus');
    expect(payload).not.toHaveProperty('email');
    expect(await screen.findByText(/profile updated successfully/i)).toBeInTheDocument();
  });
});
