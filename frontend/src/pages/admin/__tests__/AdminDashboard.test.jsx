import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AdminDashboard from '../AdminDashboard';
import adminService from '../../../services/adminService';

vi.mock('../../../services/adminService', () => ({
  default: {
    getDashboard: vi.fn(),
  },
}));

describe('AdminDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders database-backed platform statistics and activity feeds', async () => {
    adminService.getDashboard.mockResolvedValue({
      success: true,
      data: {
        stats: {
          totalStudents: 120,
          totalOwners: 35,
          verifiedOwners: 28,
          pendingVerifications: 4,
          totalHostels: 50,
          pendingHostels: 6,
          approvedHostels: 38,
          rejectedHostels: 4,
          suspendedHostels: 2,
          totalInquiries: 210,
          totalVisitRequests: 95,
          pendingReports: 3,
          reviewsAwaitingModeration: 2,
        },
        recentRegistrations: [
          { id: 'u1', fullName: 'Sara Khan', email: 'sara@example.com', role: 'STUDENT', createdAt: '2026-12-18T10:00:00Z' },
        ],
        recentOwnerSubmissions: [],
        recentHostelSubmissions: [],
        recentReports: [],
        recentModerationActivity: [],
      },
    });

    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    );

    expect(await screen.findByTestId('admin-stat-totalStudents')).toHaveTextContent('120');
    expect(screen.getByTestId('admin-stat-verifiedOwners')).toHaveTextContent('28');
    expect(screen.getByTestId('admin-stat-pendingVerifications')).toHaveTextContent('4');
    expect(screen.getByTestId('admin-stat-approvedHostels')).toHaveTextContent('38');
    expect(screen.getByTestId('admin-stat-pendingReports')).toHaveTextContent('3');
    expect(screen.getByText('Sara Khan')).toBeInTheDocument();
  });

  it('displays error banner with retry action and no fake metrics when API fails', async () => {
    const user = userEvent.setup();
    adminService.getDashboard.mockRejectedValueOnce({ message: 'Admin API unavailable' });

    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    );

    expect(await screen.findByText(/admin api unavailable/i)).toBeInTheDocument();
    expect(screen.getByTestId('admin-stat-totalStudents')).toHaveTextContent('—');

    adminService.getDashboard.mockResolvedValueOnce({
      success: true,
      data: { stats: { totalStudents: 15 } },
    });
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByTestId('admin-stat-totalStudents')).toHaveTextContent('15');
  });
});
