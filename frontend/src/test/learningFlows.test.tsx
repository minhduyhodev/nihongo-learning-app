import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { mockApi, resetMockState } from '../mocks/mockApi';

describe('T04 Kana, Lesson, Skills, and Quiz flows (S05–S08)', () => {
  beforeEach(() => {
    resetMockState();
    window.localStorage.clear();
  });

  it('opens S05 Kana, switches to writing mode, passes S08 Quiz >=80% to unlock Katakana', async () => {
    await mockApi.createSession({ goal: 'N5', minutesPerDay: 30, placement: 'zero' });
    const user = userEvent.setup();
    render(<App />);

    // Open Hiragana lesson from Today
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Hôm nay học gì/i })).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: /Học bài: Nhập môn 1/i }));

    // S05 Kana
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Nhập môn 1: Bảng chữ Hiragana/i })).toBeInTheDocument();
    });
    await user.click(screen.getByRole('tab', { name: /Tập viết/i }));
    expect(screen.getByLabelText(/Khung tập viết chữ/i)).toBeInTheDocument();

    // Go to S08 Quiz
    await user.click(screen.getByRole('button', { name: /Quiz mở khóa/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Bài kiểm tra hoàn thành bài học/i })).toBeInTheDocument();
    });

    // Answer all 5 Hiragana questions correctly
    await user.click(screen.getByRole('button', { name: /^a$/i }));
    await user.click(screen.getByRole('button', { name: /^し$/i }));
    await user.click(screen.getByRole('button', { name: /Ngọn núi/i }));
    await user.click(screen.getByRole('button', { name: /^ね$/i }));
    await user.click(screen.getByRole('button', { name: /n \(âm mũi\)/i }));

    await user.click(screen.getByRole('button', { name: /Nộp bài Quiz/i }));

    await waitFor(() => {
      expect(screen.getByText(/100% \(5\/5 câu đúng\)/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/Đã mở bài mới/i)).toBeInTheDocument();
  });

  it('supports S06 Lesson tabs and S07 Skills including tap-to-lookup dictionary and explicit mic consent', async () => {
    await mockApi.createSession({ goal: 'N5', minutesPerDay: 30, placement: 'test' });
    // Unlock N5 Lesson 1 via placement
    await mockApi.submitPlacement({
      answers: [
        { questionId: 'pl-1', optionId: 'a' },
        { questionId: 'pl-2', optionId: 'b' },
        { questionId: 'pl-3', optionId: 'b' },
        { questionId: 'pl-4', optionId: 'b' },
        { questionId: 'pl-5', optionId: 'a' },
      ],
    });

    const user = userEvent.setup();
    render(<App />);

    // Navigate to Roadmap -> N5 -> Open N5 Lesson 1
    await user.click(screen.getAllByRole('button', { name: 'Lộ trình' })[0]);
    await user.click(screen.getByRole('tab', { name: /^N5/i }));
    await waitFor(() => {
      expect(screen.getByText(/N5 Bài 1: Chào hỏi & Giới thiệu bản thân/i)).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: /Vào học/i }));

    // S06 Lesson tabs
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /N5 Bài 1/i })).toBeInTheDocument();
    });
    await user.click(screen.getByRole('tab', { name: /Ngữ pháp/i }));
    expect(screen.getByText(/N1 は N2 です/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Kanji/i }));
    expect(screen.getByText(/NHẬT/)).toBeInTheDocument();

    // S07 Skills
    await user.click(screen.getByRole('button', { name: /^4 Kỹ năng$/i }));
    await waitFor(() => {
      expect(screen.getByText(/Luyện nghe có tốc độ & phụ đề/i)).toBeInTheDocument();
    });

    // Reading tap-word dictionary lookup
    await user.click(screen.getByRole('tab', { name: /Đọc/i }));
    await user.click(screen.getByRole('button', { name: '学生' }));
    await waitFor(() => {
      expect(screen.getByText(/học sinh, sinh viên/i)).toBeInTheDocument();
    });

    // Speaking consent gate
    await user.click(screen.getByRole('tab', { name: /Nói/i }));
    const startRecBtn = screen.getByRole('button', { name: /Bắt đầu ghi âm/i });
    expect(startRecBtn).toBeDisabled();
    await user.click(screen.getByRole('checkbox'));
    expect(startRecBtn).toBeEnabled();

    // Writing check
    await user.click(screen.getByRole('tab', { name: /Viết/i }));
    await user.type(screen.getByPlaceholderText(/Nhập Hiragana/i), 'わたしはがくせいです');
    await user.click(screen.getByRole('button', { name: /Kiểm tra đáp án/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Chính xác/i);
  });
});
