import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ManageRooms from '../ManageRooms';
import ownerService from '../../../services/ownerService';

vi.mock('../../../services/ownerService', () => ({
  default: {
    getHostels: vi.fn(),
    getRooms: vi.fn(),
    createRoom: vi.fn(),
    updateRoom: vi.fn(),
  },
}));

describe('ManageRooms', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    ownerService.getHostels.mockResolvedValue({
      success: true,
      data: [{ id: 'h-1', name: 'Margalla Residency', city: 'Islamabad' }],
    });
  });

  it('validates room rent and ensures available beds cannot exceed total beds', async () => {
    const user = userEvent.setup();
    ownerService.getRooms.mockResolvedValue({ success: true, data: [] });

    render(
      <MemoryRouter initialEntries={['/owner/rooms?hostelId=h-1']}>
        <ManageRooms />
      </MemoryRouter>
    );

    await user.click(await screen.findByRole('button', { name: /add room/i }));
    const form = screen.getByLabelText(/monthly rent/i).closest('form');
    const q = within(form);

    await user.type(q.getByLabelText(/monthly rent/i), '0');
    const totalInput = q.getByLabelText(/total beds/i);
    await user.clear(totalInput);
    await user.type(totalInput, '2');
    const availInput = q.getByLabelText(/available beds/i);
    await user.clear(availInput);
    await user.type(availInput, '5');

    await user.click(q.getByRole('button', { name: /^add room$/i }));

    expect(await q.findByText(/monthly rent must be a positive amount/i)).toBeInTheDocument();
    expect(q.getByText(/available beds cannot exceed total beds/i)).toBeInTheDocument();
    expect(ownerService.createRoom).not.toHaveBeenCalled();
  });

  it('creates a valid room and refreshes the room list', async () => {
    const user = userEvent.setup();
    ownerService.getRooms.mockResolvedValue({ success: true, data: [] });
    ownerService.createRoom.mockResolvedValue({ success: true, data: { id: 'r-1' } });

    render(
      <MemoryRouter initialEntries={['/owner/rooms?hostelId=h-1']}>
        <ManageRooms />
      </MemoryRouter>
    );

    await user.click(await screen.findByRole('button', { name: /add first room/i }));
    const form = screen.getByLabelText(/monthly rent/i).closest('form');
    const q = within(form);

    await user.selectOptions(q.getByRole('combobox', { name: /room type/i }), 'DOUBLE');
    await user.type(q.getByLabelText(/monthly rent/i), '22000');
    const totalInput = q.getByLabelText(/total beds/i);
    await user.clear(totalInput);
    await user.type(totalInput, '6');
    const availInput = q.getByLabelText(/available beds/i);
    await user.clear(availInput);
    await user.type(availInput, '3');
    await user.type(q.getByLabelText(/room facilities/i), 'Attached bath, Study desk');

    await user.click(q.getByRole('button', { name: /^add room$/i }));

    await waitFor(() => {
      expect(ownerService.createRoom).toHaveBeenCalledWith('h-1', {
        type: 'DOUBLE',
        monthlyRent: 22000,
        totalBeds: 6,
        availableBeds: 3,
        facilities: ['Attached bath', 'Study desk'],
        description: '',
        isAvailable: true,
      });
    });
  });
});
