import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ManageAvailability from '../ManageAvailability';
import ownerService from '../../../services/ownerService';

vi.mock('../../../services/ownerService', () => ({
  default: {
    getHostels: vi.fn(),
    getRooms: vi.fn(),
    getAvailabilityHistory: vi.fn(),
    updateRoomAvailability: vi.fn(),
  },
}));

describe('ManageAvailability', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    ownerService.getHostels.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'h-1',
          name: 'Campus View Hostel',
          city: 'Islamabad',
          lastAvailabilityUpdate: '2026-12-18T10:00:00Z',
        },
      ],
    });
    ownerService.getRooms.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'r-1',
          type: 'TRIPLE',
          monthlyRent: 16000,
          totalBeds: 6,
          availableBeds: 2,
          isAvailable: true,
          updatedAt: '2026-12-18T10:00:00Z',
        },
      ],
    });
    ownerService.getAvailabilityHistory.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'log-1',
          roomType: 'TRIPLE',
          previousAvailableBeds: 3,
          newAvailableBeds: 2,
          note: 'Student joined',
          createdAt: '2026-12-18T10:00:00Z',
        },
      ],
    });
  });

  it('rejects available beds exceeding total capacity', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/owner/availability?hostelId=h-1']}>
        <ManageAvailability />
      </MemoryRouter>
    );

    const input = await screen.findByRole('spinbutton', { name: /available beds for triple/i });
    await user.clear(input);
    await user.type(input, '9');
    await user.click(screen.getByRole('button', { name: /update availability/i }));

    expect(await screen.findByText(/cannot exceed total beds \(6\)/i)).toBeInTheDocument();
    expect(ownerService.updateRoomAvailability).not.toHaveBeenCalled();
  });

  it('updates availability with note and displays history', async () => {
    const user = userEvent.setup();
    ownerService.updateRoomAvailability.mockResolvedValue({ success: true });

    render(
      <MemoryRouter initialEntries={['/owner/availability?hostelId=h-1']}>
        <ManageAvailability />
      </MemoryRouter>
    );

    expect(await screen.findByText('Student joined')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /increase available beds for triple/i }));
    await user.type(screen.getByLabelText(/update note for triple/i), '1 bed vacated');
    await user.click(screen.getByRole('button', { name: /update availability/i }));

    await waitFor(() => {
      expect(ownerService.updateRoomAvailability).toHaveBeenCalledWith('r-1', {
        availableBeds: 3,
        isAvailable: true,
        note: '1 bed vacated',
      });
    });
  });
});
