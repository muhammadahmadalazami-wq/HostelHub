import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OwnerVisitRequests from '../OwnerVisitRequests';
import ownerService from '../../../services/ownerService';

vi.mock('../../../services/ownerService', () => ({
  default: {
    getVisits: vi.fn(),
    updateVisit: vi.fn(),
  },
}));

describe('OwnerVisitRequests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows non-booking notice and accepts a pending visit request', async () => {
    const user = userEvent.setup();
    ownerService.getVisits.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'v-1',
          hostelName: 'Green View Boys Hostel',
          studentName: 'Hamza',
          preferredDate: '2026-12-22',
          preferredTime: '15:00',
          status: 'PENDING',
        },
      ],
    });
    ownerService.updateVisit.mockResolvedValue({ success: true });

    render(<OwnerVisitRequests />);

    expect(await screen.findByText(/not an online booking/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /accept visit/i }));

    await waitFor(() => {
      expect(ownerService.updateVisit).toHaveBeenCalledWith('v-1', { status: 'ACCEPTED' });
    });
  });

  it('allows proposing another date and time (RESCHEDULED)', async () => {
    const user = userEvent.setup();
    ownerService.getVisits.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'v-2',
          hostelName: 'Campus Heights',
          studentName: 'Bilal',
          preferredDate: '2026-12-22',
          preferredTime: '11:00',
          status: 'PENDING',
        },
      ],
    });
    ownerService.updateVisit.mockResolvedValue({ success: true });

    render(<OwnerVisitRequests />);

    await user.click(await screen.findByRole('button', { name: /propose another time/i }));
    await user.type(screen.getByLabelText(/proposed date/i), '2026-12-24');
    await user.type(screen.getByLabelText(/proposed time/i), '16:30');
    await user.click(screen.getByRole('button', { name: /send proposed time/i }));

    await waitFor(() => {
      expect(ownerService.updateVisit).toHaveBeenCalledWith('v-2', {
        status: 'RESCHEDULED',
        proposedDate: '2026-12-24',
        proposedTime: '16:30',
        responseNote: '',
      });
    });
  });
});
