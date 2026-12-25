import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import AdminAuditLogs from '../AdminAuditLogs';
import adminService from '../../../services/adminService';

vi.mock('../../../services/adminService', () => ({
  default: {
    getAuditLogs: vi.fn(),
  },
}));

describe('AdminAuditLogs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders immutable audit log entries with transition, reason, and admin identity', async () => {
    adminService.getAuditLogs.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'log-1',
          action: 'HOSTEL_APPROVED',
          targetType: 'Hostel',
          targetId: 'h-42',
          previousStatus: 'PENDING',
          newStatus: 'APPROVED',
          reason: 'Verified address and photos.',
          adminName: 'Admin One',
          createdAt: '2026-12-18T11:30:00Z',
        },
      ],
    });

    render(<AdminAuditLogs />);

    expect(await screen.findByText('HOSTEL_APPROVED')).toBeInTheDocument();
    expect(screen.getByText('Verified address and photos.')).toBeInTheDocument();
    expect(screen.getByText('Admin One')).toBeInTheDocument();
    expect(screen.getByText(/immutable audit trail/i)).toBeInTheDocument();
  });
});
