import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OwnerInquiries from '../OwnerInquiries';
import ownerService from '../../../services/ownerService';

vi.mock('../../../services/ownerService', () => ({
  default: {
    getInquiries: vi.fn(),
    updateInquiry: vi.fn(),
  },
}));

describe('OwnerInquiries', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays inquiries and submits a reply setting status to RESPONDED', async () => {
    const user = userEvent.setup();
    ownerService.getInquiries.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'inq-1',
          hostelName: 'Green View Boys Hostel',
          studentName: 'Usman Tariq',
          message: 'Do you include mess charges in rent?',
          status: 'NEW',
          createdAt: '2026-12-18T10:00:00Z',
        },
      ],
    });
    ownerService.updateInquiry.mockResolvedValue({ success: true });

    render(<OwnerInquiries />);

    expect(await screen.findByText(/mess charges in rent/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^reply$/i }));
    await user.type(screen.getByLabelText(/reply to student/i), 'Yes, breakfast and dinner are included.');
    await user.click(screen.getByRole('button', { name: /send response/i }));

    await waitFor(() => {
      expect(ownerService.updateInquiry).toHaveBeenCalledWith('inq-1', {
        status: 'RESPONDED',
        responseMessage: 'Yes, breakfast and dinner are included.',
      });
    });
  });

  it('allows marking a NEW inquiry as VIEWED', async () => {
    const user = userEvent.setup();
    ownerService.getInquiries.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'inq-2',
          hostelName: 'Campus Inn',
          studentName: 'Ali',
          message: 'Any single room left?',
          status: 'NEW',
        },
      ],
    });
    ownerService.updateInquiry.mockResolvedValue({ success: true });

    render(<OwnerInquiries />);

    await user.click(await screen.findByRole('button', { name: /mark viewed/i }));
    await waitFor(() => {
      expect(ownerService.updateInquiry).toHaveBeenCalledWith('inq-2', {
        status: 'VIEWED',
        responseMessage: undefined,
      });
    });
  });
});
