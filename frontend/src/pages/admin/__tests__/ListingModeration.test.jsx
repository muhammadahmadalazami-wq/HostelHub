import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ListingModeration from '../ListingModeration';
import adminService from '../../../services/adminService';

vi.mock('../../../services/adminService', () => ({
  default: {
    getHostels: vi.fn(),
    getHostelById: vi.fn(),
    approveHostel: vi.fn(),
    rejectHostel: vi.fn(),
    suspendHostel: vi.fn(),
    restoreHostel: vi.fn(),
  },
}));

describe('ListingModeration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const hostel = {
      id: 'h-1',
      name: 'Margalla Boys Hostel',
      category: 'BOYS',
      city: 'Islamabad',
      area: 'H-12',
      address: 'Street 5, H-12',
      description: 'Clean hostel close to NUST main gate.',
      ownerName: 'Ali Hassan',
      status: 'PENDING',
      rooms: [{ id: 'r-1', type: 'DOUBLE', monthlyRent: 18000, availableBeds: 2, totalBeds: 4 }],
      facilities: ['Wi-Fi', 'Mess'],
      photos: [],
    };
    adminService.getHostels.mockResolvedValue({ success: true, data: [hostel] });
    adminService.getHostelById.mockResolvedValue({ success: true, data: hostel });
  });

  it('inspects hostel details and approves listing', async () => {
    const user = userEvent.setup();
    adminService.approveHostel.mockResolvedValue({ success: true });

    render(<ListingModeration />);

    await user.click(await screen.findByRole('button', { name: /inspect/i }));
    expect(await screen.findByText(/clean hostel close to nust/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /approve listing/i }));

    await waitFor(() => {
      expect(adminService.approveHostel).toHaveBeenCalledWith('h-1', { reason: '' });
    });
  });

  it('requires reason when rejecting a listing', async () => {
    const user = userEvent.setup();
    adminService.rejectHostel.mockResolvedValue({ success: true });

    render(<ListingModeration />);

    await user.click(await screen.findByRole('button', { name: /inspect/i }));
    await user.click(await screen.findByRole('button', { name: /^reject$/i }));
    await user.click(screen.getByRole('button', { name: /confirm reject/i }));
    expect(await screen.findByText(/reason is required/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/reason/i), 'Photos are missing for attached washrooms.');
    await user.click(screen.getByRole('button', { name: /confirm reject/i }));

    await waitFor(() => {
      expect(adminService.rejectHostel).toHaveBeenCalledWith('h-1', {
        reason: 'Photos are missing for attached washrooms.',
      });
    });
  });
});
