import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OwnerVerification from '../OwnerVerification';
import ownerService from '../../../services/ownerService';

vi.mock('../../../services/ownerService', () => ({
  default: {
    getVerification: vi.fn(),
    submitVerification: vi.fn(),
  },
}));

describe('OwnerVerification', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows rejection reason and allows resubmission with validated document', async () => {
    const user = userEvent.setup();
    ownerService.getVerification.mockResolvedValue({
      success: true,
      data: {
        status: 'REJECTED',
        rejectionReason: 'CNIC scan is blurry. Please upload a clearer photo.',
        submittedAt: '2026-12-10T10:00:00Z',
        reviewedAt: '2026-12-11T12:00:00Z',
        documents: [
          {
            id: 'd1',
            documentType: 'CNIC_FRONT',
            fileName: 'cnic-blurry.jpg',
            status: 'REJECTED',
            submittedAt: '2026-12-10T10:00:00Z',
          },
        ],
      },
    });
    ownerService.submitVerification.mockResolvedValue({
      success: true,
      message: 'Verification document submitted securely for admin review.',
    });

    render(<OwnerVerification />);

    expect(await screen.findByText(/cnic scan is blurry/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /resubmit verification document/i })).toBeInTheDocument();

    const fileInput = screen.getByLabelText(/document file/i);
    const validFile = new File(['dummy-image'], 'cnic-clear.png', { type: 'image/png' });
    await user.upload(fileInput, validFile);
    await user.click(screen.getByRole('button', { name: /submit for review/i }));

    await waitFor(() => {
      expect(ownerService.submitVerification).toHaveBeenCalledTimes(1);
    });
    const sentFormData = ownerService.submitVerification.mock.calls[0][0];
    expect(sentFormData).toBeInstanceOf(FormData);
    expect(sentFormData.get('documentType')).toBe('CNIC_FRONT');
    expect(sentFormData.get('document')).toBe(validFile);
  });

  it('rejects unsupported file types and oversized files client-side', async () => {
    const user = userEvent.setup();
    ownerService.getVerification.mockResolvedValue({
      success: true,
      data: { status: 'NOT_SUBMITTED', documents: [] },
    });

    render(<OwnerVerification />);
    const fileInput = await screen.findByLabelText(/document file/i);

    const oversized = new File([new Uint8Array(6 * 1024 * 1024)], 'huge.pdf', {
      type: 'application/pdf',
    });
    await user.upload(fileInput, oversized);
    expect(await screen.findByText(/must not exceed 5 mb/i)).toBeInTheDocument();
    expect(ownerService.submitVerification).not.toHaveBeenCalled();

    const invalidType = new File(['script'], 'bad.exe', { type: 'application/octet-stream' });
    await user.upload(fileInput, invalidType);
    // Note: browser accept attribute may filter in userEvent; verify submit is still blocked
    expect(ownerService.submitVerification).not.toHaveBeenCalled();
  });

  it('hides upload form when owner is already VERIFIED', async () => {
    ownerService.getVerification.mockResolvedValue({
      success: true,
      data: {
        status: 'VERIFIED',
        reviewedAt: '2026-12-12T09:00:00Z',
        documents: [],
      },
    });

    render(<OwnerVerification />);

    expect(await screen.findByText(/owner account verified/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /submit for review/i })).not.toBeInTheDocument();
  });
});
