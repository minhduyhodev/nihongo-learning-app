import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { resetMockState } from '../mocks/mockApi';

describe('T02 Onboarding, Today & Roadmap flow', () => {
  beforeEach(() => {
    resetMockState();
    window.localStorage.clear();
  });

  it('completes onboarding from zero -> lands on Today with 5 mobile nav items -> navigates to Roadmap', async () => {
    const user = userEvent.setup();
    render(<App />);

    // S01 Chào mừng
    expect(screen.getByRole('heading', { name: /Bắt đầu hành trình tiếng Nhật/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /45 phút/i }));
    await user.click(screen.getByRole('button', { name: /Tạo kế hoạch & Học ngay/i }));

    // S03 Hôm nay
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Hôm nay học gì/i })).toBeInTheDocument();
    });
    expect(screen.getByText(/45 phút/i)).toBeInTheDocument();

    // Mobile nav contains exact 5 tabs
    const mobileNav = screen.getByRole('navigation', { name: /Điều hướng di động/i });
    expect(mobileNav).toHaveTextContent('Hôm nay');
    expect(mobileNav).toHaveTextContent('Lộ trình');
    expect(mobileNav).toHaveTextContent('Ôn tập');
    expect(mobileNav).toHaveTextContent('Luyện thi');
    expect(mobileNav).toHaveTextContent('Cá nhân');

    // Recalculate plan
    await user.click(screen.getByRole('button', { name: /Điều chỉnh lịch/i }));
    await user.click(screen.getByRole('button', { name: /60 phút/i }));
    await user.click(screen.getByRole('button', { name: /Cập nhật lịch hôm nay/i }));
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/60 phút/);
    });

    // Navigate to S04 Lộ trình
    await user.click(screen.getAllByRole('button', { name: 'Lộ trình' })[0]);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Lộ trình học tiếng Nhật/i })).toBeInTheDocument();
    });
    expect(screen.getByText(/Nhập môn 1: Bảng chữ Hiragana/i)).toBeInTheDocument();

    // Check N3 roadmap is explicitly marked unavailable
    await user.click(screen.getByRole('tab', { name: /N3/i }));
    await waitFor(() => {
      expect(screen.getByText(/Cấp N3 thuộc lộ trình mở rộng/i)).toBeInTheDocument();
    });
  });

  it('supports optional placement test and skip', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Làm kiểm tra đầu vào/i }));
    await user.click(screen.getByRole('button', { name: /Vào kiểm tra đầu vào/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Kiểm tra đầu vào nhanh/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Bỏ qua/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Hôm nay học gì/i })).toBeInTheDocument();
    });
  });
});
