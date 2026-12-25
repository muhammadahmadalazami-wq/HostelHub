import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import OwnerDashboard from '../OwnerDashboard';
import ownerService from '../../../services/ownerService';
import * as AuthContextModule from '../../../context/AuthContext';

vi.mock('../../../services/ownerService', () => ({
  default: {
    getDashboard: vi.fn(),
    getNotifications: vi.fn(),
    markNotificationRead: vi.fn(),
  },
}));

vi.mock('../../../context/AuthContext', async () => {
  const actual = await vi.importActual('../../../context/AuthContext');
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

const mockOwner = {
  id: 'owner-1',
  fullName: 'Ali Hassan',
  email: 'ali@example.com',
  role: 'OWNER',
  status: 'ACTIVE',
  emailVerified: true,
  ownerProfile: { verificationStatus: 'VERIFIED' },
};

function renderDashboard() {
  AuthContextModule.useAuth.mockReturnValue({ user: mockOwner });
  return render(
    <MemoryRouter>
      <OwnerDashboard />
    </MemoryRouter>
  );
}

describe('OwnerDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders live backend statistics, sections, and marks notification as read', async () => {
    const user = userEvent.setup();
    ownerService.getDashboard.mockResolvedValue({
      success: true,
      data: {
        stats: {
          totalHostels: 4,
          approvedHostels: 2,
          pendingHostels: 1,
          rejectedHostels: 0,
          draftHostels: 1,
          totalRooms: 12,
          availableBeds: 7,
          newInquiries: 3,
          pendingVisitRequests: 2,
        },
        recentInquiries: [
          {
            id: 'inq-1',
            hostelName: 'Green View Boys Hostel',
            studentName: 'Usman',
            message: 'Is Wi-Fi available in single rooms?',
            status: 'NEW',
            createdAt: '2026-12-18T10:00:00Z',
          },
        ],
        recentVisits: [
          {
            id: 'vis-1',
            hostelName: 'Green View Boys Hostel',
            studentName: 'Hamza',
            preferredDate: '2026-12-22',
            preferredTime: '14:00',
            status: 'PENDING',
          },
        ],
        hostelStatuses: [
          { id: 'h-1', name: 'Green View Boys Hostel', area: 'H-12', city: 'Islamabad', status: 'APPROVED' },
        ],
        availabilitySummary: [
          {
            hostelId: 'h-1',
            hostelName: 'Green View Boys Hostel',
            availableBeds: 7,
            totalBeds: 20,
            lastAvailabilityUpdate: '2026-12-18T08:30:00Z',
          },
        ],
      },
    });
    ownerService.getNotifications.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'n-1',
          title: 'Listing Approved',
          body: 'Green View Boys Hostel is now live.',
          isRead: false,
          createdAt: '2026-12-18T09:00:00Z',
        },
      ],
    });
    ownerService.markNotificationRead.mockResolvedValue({ success: true });

    renderDashboard();

    expect(await screen.findByTestId('stat-totalHostels')).toHaveTextContent('4');
    expect(screen.getByTestId('stat-approvedHostels')).toHaveTextContent('2');
    expect(screen.getByTestId('stat-availableBeds')).toHaveTextContent('7');
    expect(screen.getByTestId('stat-newInquiries')).toHaveTextContent('3');
    expect(screen.getByText(/Is Wi-Fi available in single rooms/i)).toBeInTheDocument();
    expect(screen.getByText('7 / 20 beds')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /mark read/i }));
    await waitFor(() => {
      expect(ownerService.markNotificationRead).toHaveBeenCalledWith('n-1');
    });
  });

  it('shows empty states and no fake metrics when backend returns empty data', async () => {
    ownerService.getDashboard.mockResolvedValue({
      success: true,
      data: {
        stats: {
          totalHostels: 0,
          approvedHostels: 0,
          pendingHostels: 0,
          rejectedHostels: 0,
          draftHostels: 0,
          totalRooms: 0,
          availableBeds: 0,
          newInquiries: 0,
          pendingVisitRequests: 0,
        },
        recentInquiries: [],
        recentVisits: [],
        hostelStatuses: [],
        availabilitySummary: [],
      },
    });
    ownerService.getNotifications.mockResolvedValue({ success: true, data: [] });

    renderDashboard();

    expect(await screen.findByText(/no inquiries yet/i)).toBeInTheDocument();
    expect(screen.getByText(/no visit requests yet/i)).toBeInTheDocument();
    expect(screen.getByText(/no hostel listings yet/i)).toBeInTheDocument();
    expect(screen.getByText(/no notifications/i)).toBeInTheDocument();
  });

  it('displays error banner with retry action when API fails', async () => {
    const user = userEvent.setup();
    ownerService.getDashboard.mockRejectedValueOnce({ message: 'Backend offline' });
    ownerService.getNotifications.mockResolvedValue({ success: true, data: [] });

    renderDashboard();

    expect(await screen.findByText(/backend offline/i)).toBeInTheDocument();
    expect(screen.getByTestId('stat-totalHostels')).toHaveTextContent('—');

    ownerService.getDashboard.mockResolvedValueOnce({
      success: true,
      data: { stats: { totalHostels: 1 } },
    });
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByTestId('stat-totalHostels')).toHaveTextContent('1');
  });
});
