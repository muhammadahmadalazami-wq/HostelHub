import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ManageHostels from '../ManageHostels';
import ownerService from '../../../services/ownerService';

vi.mock('../../../services/ownerService', () => ({
  default: {
    getHostels: vi.fn(),
    submitHostel: vi.fn(),
    toggleHostelActive: vi.fn(),
  },
}));

describe('ManageHostels', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders listings, displays rejection reason, and submits draft after confirmation', async () => {
    const user = userEvent.setup();
    ownerService.getHostels.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'h-draft',
          name: 'Draft Residency',
          category: 'BOYS',
          city: 'Islamabad',
          area: 'H-12',
          status: 'DRAFT',
        },
        {
          id: 'h-rejected',
          name: 'Old Girls Hostel',
          category: 'GIRLS',
          city: 'Rawalpindi',
          area: 'Satellite Town',
          status: 'REJECTED',
          rejectionReason: 'Missing room photographs and clear address.',
        },
        {
          id: 'h-approved',
          name: 'Campus Heights',
          category: 'BOYS',
          city: 'Islamabad',
          area: 'G-11',
          status: 'APPROVED',
          isActive: true,
          rentMin: 15000,
          rentMax: 25000,
        },
      ],
    });
    ownerService.submitHostel.mockResolvedValue({ success: true, message: 'Submitted' });

    render(
      <MemoryRouter>
        <ManageHostels />
      </MemoryRouter>
    );

    expect(await screen.findByText('Draft Residency')).toBeInTheDocument();
    expect(screen.getByText(/missing room photographs/i)).toBeInTheDocument();
    expect(screen.getByText(/hidden from students until completed/i)).toBeInTheDocument();

    const submitButtons = screen.getAllByRole('button', { name: /submit for review/i });
    await user.click(submitButtons[0]);

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /submit listing/i }));

    await waitFor(() => {
      expect(ownerService.submitHostel).toHaveBeenCalledWith('h-draft');
    });
  });

  it('filters listings by search query', async () => {
    const user = userEvent.setup();
    ownerService.getHostels.mockResolvedValue({
      success: true,
      data: [
        { id: '1', name: 'NUST Inn', area: 'H-12', city: 'Islamabad', status: 'APPROVED' },
        { id: '2', name: 'Saddar Residence', area: 'Saddar', city: 'Rawalpindi', status: 'DRAFT' },
      ],
    });

    render(
      <MemoryRouter>
        <ManageHostels />
      </MemoryRouter>
    );

    expect(await screen.findByText('NUST Inn')).toBeInTheDocument();
    await user.type(screen.getByLabelText(/search hostels/i), 'Saddar');
    expect(screen.queryByText('NUST Inn')).not.toBeInTheDocument();
    expect(screen.getByText('Saddar Residence')).toBeInTheDocument();
  });
});
