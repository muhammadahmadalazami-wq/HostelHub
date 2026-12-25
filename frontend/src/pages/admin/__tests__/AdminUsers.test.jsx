import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminUsers from '../AdminUsers';
import adminService from '../../../services/adminService';

vi.mock('../../../services/adminService', () => ({
  default: {
    getUsers: vi.fn(),
    updateUserStatus: vi.fn(),
  },
}));

describe('AdminUsers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    adminService.getUsers.mockResolvedValue({
      success: true,
      data: [
        { id: 'u1', fullName: 'Usman', email: 'usman@example.com', role: 'STUDENT', status: 'ACTIVE' },
        { id: 'a1', fullName: 'Admin One', email: 'admin@hostelhub.pk', role: 'ADMIN', status: 'ACTIVE' },
      ],
    });
  });

  it('protects admin rows and suspends student accounts with a reason (no hard delete)', async () => {
    const user = userEvent.setup();
    adminService.updateUserStatus.mockResolvedValue({ success: true });

    render(<AdminUsers />);

    expect(await screen.findByText('Protected')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^suspend$/i }));
    await user.type(screen.getByLabelText(/reason/i), 'Repeated spam reports.');
    await user.click(screen.getByRole('button', { name: /confirm suspend/i }));

    await waitFor(() => {
      expect(adminService.updateUserStatus).toHaveBeenCalledWith('u1', {
        status: 'SUSPENDED',
        reason: 'Repeated spam reports.',
      });
    });
  });
});
