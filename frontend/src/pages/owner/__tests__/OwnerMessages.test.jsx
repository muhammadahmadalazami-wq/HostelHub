import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OwnerMessages from '../OwnerMessages';
import ownerService from '../../../services/ownerService';
import * as AuthContextModule from '../../../context/AuthContext';

vi.mock('../../../services/ownerService', () => ({
  default: {
    getConversations: vi.fn(),
    getConversationMessages: vi.fn(),
    sendMessage: vi.fn(),
  },
}));

vi.mock('../../../context/AuthContext', async () => {
  const actual = await vi.importActual('../../../context/AuthContext');
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

describe('OwnerMessages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    AuthContextModule.useAuth.mockReturnValue({
      user: { id: 'owner-1', role: 'OWNER', fullName: 'Ali Hassan' },
    });
  });

  it('loads conversation messages and sends a reply', async () => {
    const user = userEvent.setup();
    ownerService.getConversations.mockResolvedValue({
      success: true,
      data: [{ id: 'c-1', studentName: 'Usman', hostelName: 'Green View' }],
    });
    ownerService.getConversationMessages.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'm-1',
          senderId: 'student-1',
          senderRole: 'STUDENT',
          body: 'Can I visit tomorrow?',
          createdAt: '2026-12-18T12:00:00Z',
        },
      ],
    });
    ownerService.sendMessage.mockResolvedValue({ success: true });

    render(<OwnerMessages />);

    expect(await screen.findByText('Can I visit tomorrow?')).toBeInTheDocument();
    await user.type(screen.getByLabelText(/message text/i), 'Yes, anytime after 2 PM.');
    await user.click(screen.getByRole('button', { name: /^send$/i }));

    await waitFor(() => {
      expect(ownerService.sendMessage).toHaveBeenCalledWith('c-1', 'Yes, anytime after 2 PM.');
    });
  });
});
