import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import EditHostel from '../EditHostel';
import ownerService from '../../../services/ownerService';

vi.mock('../../../services/ownerService', () => ({
  default: {
    getHostelById: vi.fn(),
    updateHostel: vi.fn(),
    submitHostel: vi.fn(),
    uploadHostelPhoto: vi.fn(),
    deleteHostelPhoto: vi.fn(),
    getFacilities: vi.fn().mockResolvedValue({ success: true, data: [] }),
    getUniversities: vi.fn().mockResolvedValue({ success: true, data: [] }),
  },
}));

function renderEdit() {
  return render(
    <MemoryRouter initialEntries={['/owner/hostels/h-1/edit']}>
      <Routes>
        <Route path="/owner/hostels/:id/edit" element={<EditHostel />} />
        <Route path="/owner/hostels" element={<div>Hostels List</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('EditHostel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    ownerService.getFacilities.mockResolvedValue({ success: true, data: [] });
    ownerService.getUniversities.mockResolvedValue({ success: true, data: [] });
  });

  it('shows re-review warning for approved listings and uploads categorized photos', async () => {
    const user = userEvent.setup();
    ownerService.getHostelById.mockResolvedValue({
      success: true,
      data: {
        id: 'h-1',
        name: 'Campus Heights',
        description: 'Well-maintained student hostel near NUST H-12 campus.',
        category: 'BOYS',
        city: 'Islamabad',
        area: 'H-12',
        address: 'Street 4, H-12',
        contactPhone: '+92 300 1234567',
        status: 'APPROVED',
        photos: [],
      },
    });
    ownerService.uploadHostelPhoto.mockResolvedValue({ success: true });

    renderEdit();

    expect(await screen.findByText(/may send it back for administrator re-review/i)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/photo category/i), 'ROOM');
    const fileInput = screen.getByLabelText(/upload photo/i);
    const validImg = new File(['img-bytes'], 'room.jpg', { type: 'image/jpeg' });
    await user.upload(fileInput, validImg);

    await waitFor(() => {
      expect(ownerService.uploadHostelPhoto).toHaveBeenCalledTimes(1);
    });
    const sentData = ownerService.uploadHostelPhoto.mock.calls[0][1];
    expect(sentData.get('category')).toBe('ROOM');
    expect(sentData.get('photo')).toBe(validImg);
  });

  it('displays rejection reason and lets owner resubmit', async () => {
    const user = userEvent.setup();
    ownerService.getHostelById.mockResolvedValue({
      success: true,
      data: {
        id: 'h-1',
        name: 'Campus Heights',
        description: 'Quiet and clean hostel near university campus with mess.',
        category: 'BOYS',
        city: 'Islamabad',
        area: 'H-12',
        address: 'Street 4, H-12',
        contactPhone: '+92 300 1234567',
        status: 'REJECTED',
        rejectionReason: 'Please add complete gate timings and fix contact number.',
        photos: [],
      },
    });
    ownerService.updateHostel.mockResolvedValue({ success: true, data: {} });
    ownerService.submitHostel.mockResolvedValue({ success: true, message: 'Resubmitted!' });

    renderEdit();

    expect(await screen.findByText(/add complete gate timings/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /save & resubmit/i }));

    await waitFor(() => {
      expect(ownerService.updateHostel).toHaveBeenCalledTimes(1);
      expect(ownerService.submitHostel).toHaveBeenCalledWith('h-1');
    });
  });
});
