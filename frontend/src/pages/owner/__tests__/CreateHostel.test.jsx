import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import CreateHostel from '../CreateHostel';
import ownerService from '../../../services/ownerService';

vi.mock('../../../services/ownerService', () => ({
  default: {
    getFacilities: vi.fn().mockResolvedValue({ success: true, data: [] }),
    getUniversities: vi.fn().mockResolvedValue({ success: true, data: [] }),
    createHostel: vi.fn(),
    submitHostel: vi.fn(),
  },
}));

function renderCreate() {
  return render(
    <MemoryRouter initialEntries={['/owner/hostels/new']}>
      <Routes>
        <Route path="/owner/hostels/new" element={<CreateHostel />} />
        <Route path="/owner/hostels/:id/edit" element={<div>Edit Hostel Draft Page</div>} />
        <Route path="/owner/hostels" element={<div>Manage Hostels Page</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('CreateHostel & Draft Management', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    ownerService.getFacilities.mockResolvedValue({ success: true, data: [] });
    ownerService.getUniversities.mockResolvedValue({ success: true, data: [] });
  });

  it('allows saving an incomplete listing as a private draft with only a name', async () => {
    const user = userEvent.setup();
    ownerService.createHostel.mockResolvedValue({
      success: true,
      data: { id: 'draft-1', name: 'Margalla View Hostel', status: 'DRAFT' },
    });

    renderCreate();

    await user.type(screen.getByLabelText(/hostel name/i), 'Margalla View Hostel');
    await user.click(screen.getByRole('button', { name: /save as draft/i }));

    await waitFor(() => {
      expect(ownerService.createHostel).toHaveBeenCalledTimes(1);
    });
    expect(ownerService.submitHostel).not.toHaveBeenCalled();
    expect(await screen.findByText('Edit Hostel Draft Page')).toBeInTheDocument();
  });

  it('blocks Submit for Review when required fields are incomplete', async () => {
    const user = userEvent.setup();
    renderCreate();

    await user.type(screen.getByLabelText(/hostel name/i), 'Incomplete Hostel');
    await user.click(screen.getByRole('button', { name: /save & submit for review/i }));

    expect(await screen.findByText(/description must be at least 20 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/area \/ sector is required/i)).toBeInTheDocument();
    expect(screen.getByText(/full address is required/i)).toBeInTheDocument();
    expect(ownerService.createHostel).not.toHaveBeenCalled();
    expect(ownerService.submitHostel).not.toHaveBeenCalled();
  });
});
