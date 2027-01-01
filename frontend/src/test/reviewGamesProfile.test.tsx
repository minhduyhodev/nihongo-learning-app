import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { mockApi, resetMockState } from '../mocks/mockApi';

describe('T04 Review, Games, Exam, Achievements & Profile flows (S09–S14)', () => {
  beforeEach(() => {
    resetMockState();
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('enforces active recall on S09 Flashcard SRS, renders S11 Games, S12 Exam disclaimer, S13 Map, and S14 toggles', async () => {
    await mockApi.createSession({ goal: 'N5', minutesPerDay: 30, placement: 'zero' });
    const user = userEvent.setup();
    render(<App />);

    // Navigate to Ôn tập (S09 Flashcard)
    await user.click(screen.getAllByRole('button', { name: 'Ôn tập' })[0]);
    await waitFor(() => {
      expect(screen.getByText(/Tự nhớ nghĩa trước khi lật thẻ/i)).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /Tốt/i })).not.toBeInTheDocument();

    // Flip and rate Good
    await user.click(screen.getByRole('button', { name: /Hiện đáp án/i }));
    await user.click(screen.getByRole('button', { name: /Tốt/i }));
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/Đã xếp lịch ôn lại thẻ/i);
    });

    // S11 Games
    await user.click(screen.getByRole('tab', { name: /Trò chơi/i }));
    await waitFor(() => {
      expect(screen.getByText(/Trò chơi ôn đúng từ đã học/i)).toBeInTheDocument();
    });
    await user.click(screen.getByRole('tab', { name: /Xếp câu/i }));
    expect(screen.getByText(/Xếp câu tiếng Nhật đúng nghĩa/i)).toBeInTheDocument();

    // S12 Exam Practice with explicit non-equivalence disclaimer
    await user.click(screen.getAllByRole('button', { name: 'Luyện thi' })[0]);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Luyện thi JLPT/i })).toBeInTheDocument();
    });
    expect(screen.getByText(/không tương đương điểm chuẩn hóa/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Chấm điểm mô phỏng/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Điểm mô phỏng/i);

    // S14 Profile -> Dark Mode & Furigana accessible switches + S13 Achievements
    await user.click(screen.getAllByRole('button', { name: 'Cá nhân' })[0]);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Cá nhân & Cài đặt/i })).toBeInTheDocument();
    });

    const darkSwitch = screen.getByRole('switch', { name: /Chế độ tối \(Dark mode\)/i });
    await user.click(darkSwitch);
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    // Navigate to S13 Achievements & Japan Map
    await user.click(screen.getByRole('button', { name: /^Thành tích$/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Thành tích & Hành trình Nhật Bản/i })).toBeInTheDocument();
    });
    expect(screen.getByRole('img', { name: /Bản đồ Nhật Bản/i })).toBeInTheDocument();
  });
});
