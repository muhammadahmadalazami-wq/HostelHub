import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ManageReports from '../ManageReports';
import adminService from '../../../services/adminService';

vi.mock('../../../services/adminService', () => ({
  default: {
    getReports: vi.fn(),
    resolveReport: vi.fn(),
  },
}));

describe('ManageReports', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    adminService.getReports.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'rep-1',
          category: 'INCORRECT_HOSTEL_INFORMATION',
          targetType: 'Hostel',
          targetName: 'Old Hostel',
          reporterName: 'Sara',
          reason: 'Listed rent is outdated.',
          status: 'OPEN',
        },
      ],
    });
  });

  it('requires documented resolution note before resolving a report', async () => {
    const user = userEvent.setup();
    adminService.resolveReport.mockResolvedValue({ success: true });

    render(<ManageReports />);

    await user.click(await screen.findByRole('button', { name: /resolve report/i }));
    expect(await screen.findByText(/document a brief resolution note/i)).toBeInTheDocument();
    expect(adminService.resolveReport).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/resolution note/i), 'Contacted owner; rent updated.');
    await user.click(screen.getByRole('button', { name: /resolve report/i }));

    await waitFor(() => {
      expect(adminService.resolveReport).toHaveBeenCalledWith('rep-1', {
        status: 'RESOLVED',
        resolutionNote: 'Contacted owner; rent updated.',
      });
    });
  });
});
