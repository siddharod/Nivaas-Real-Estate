import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';

vi.mock('../api/authApi', () => ({
  authApi: {
    getMe: vi.fn().mockRejectedValue(new Error('Unauthenticated')),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    forgotPassword: vi.fn(),
    resetPassword: vi.fn(),
    updateProfile: vi.fn(),
    changePassword: vi.fn(),
  },
}));

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter>{ui}</MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('Stage 1 Auth Pages', () => {
  it('renders Sign In page with email, password, and forgot password link', async () => {
    renderWithProviders(<LoginPage />);
    expect(await screen.findByRole('heading', { name: /Sign in to Nivaas/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Forgot password/i })).toBeInTheDocument();
  });

  it('renders Register page with buyer, seller, and agent role options', async () => {
    renderWithProviders(<RegisterPage />);
    expect(
      await screen.findByRole('heading', { name: /Create your Nivaas account/i })
    ).toBeInTheDocument();
    const roleSelect = screen.getByLabelText(/Account Role/i) as HTMLSelectElement;
    const options = Array.from(roleSelect.options).map((opt) => opt.value);
    expect(options).toEqual(['buyer', 'seller', 'agent']);
  });
});
