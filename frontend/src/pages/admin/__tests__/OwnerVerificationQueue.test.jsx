import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OwnerVerificationQueue from '../OwnerVerificationQueue';
import adminService from '../../../services/adminService';

vi.mock('../../../services/adminService', () => ({
  default: {
    getVerifications: vi.fn(),
    getVerificationDocumentBlob: vi.fn(),
    reviewVerification: vi.fn(),
  },
}));

describe('OwnerVerificationQueue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.URL.createObjectURL = vi.fn(() => 'blob:mock-private-doc');
    window.URL.revokeObjectURL = vi.fn();

    adminService.getVerifications.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'ver-1',
          ownerName: 'Ali Hassan',
          email: 'ali@example.com',
          status: 'PENDING',
          submittedAt: '2026-12-18T10:00:00Z',
          documents: [{ id: 'doc-1', fileName: 'cnic-front.png', documentType: 'CNIC_FRONT' }],
        },
      ],
    });
  });

  it('requires a reason before rejecting a verification submission', async () => {
    const user = userEvent.setup();
    adminService.reviewVerification.mockResolvedValue({ success: true });

    render(<OwnerVerificationQueue />);

    await user.click(await screen.findByRole('button', { name: /^reject$/i }));
    await user.click(screen.getByRole('button', { name: /confirm reject/i }));
    expect(await screen.findByText(/reason is required/i)).toBeInTheDocument();
    expect(adminService.reviewVerification).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/reason/i), 'Document text is unreadable.');
    await user.click(screen.getByRole('button', { name: /confirm reject/i }));

    await waitFor(() => {
      expect(adminService.reviewVerification).toHaveBeenCalledWith('ver-1', {
        decision: 'REJECTED',
        reason: 'Document text is unreadable.',
      });
    });
  });

  it('approves verification and previews private document via authenticated blob fetch', async () => {
    const user = userEvent.setup();
    adminService.getVerificationDocumentBlob.mockResolvedValue(
      new Blob(['img'], { type: 'image/png' })
    );
    adminService.reviewVerification.mockResolvedValue({ success: true });

    render(<OwnerVerificationQueue />);

    await user.click(await screen.findByRole('button', { name: /cnic-front\.png/i }));
    await waitFor(() => {
      expect(adminService.getVerificationDocumentBlob).toHaveBeenCalledWith('ver-1', 'doc-1');
    });
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /close document preview/i }));

    await user.click(screen.getByRole('button', { name: /^approve$/i }));
    await waitFor(() => {
      expect(adminService.reviewVerification).toHaveBeenCalledWith('ver-1', {
        decision: 'VERIFIED',
        reason: '',
      });
    });
  });
});
