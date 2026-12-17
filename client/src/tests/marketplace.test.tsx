import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { PropertyCard } from '../components/property/PropertyCard';
import { AuthProvider } from '../context/AuthContext';
import { CompareProvider } from '../context/CompareContext';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { AIPropertyHubPage } from '../pages/AIPropertyHubPage';
import type { Property } from '../types/property';

vi.mock('../api/authApi', () => ({
  authApi: {
    getMe: vi.fn().mockRejectedValue(new Error('Unauthenticated')),
  },
}));

vi.mock('../api/marketplaceApi', () => ({
  aiApi: {
    getStatus: vi.fn().mockResolvedValue({
      enabled: false,
      providers: { llmConfigured: false, firecrawlConfigured: false },
    }),
  },
}));

function wrap(ui: React.ReactElement) {
  return render(
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <CompareProvider>
            <MemoryRouter>{ui}</MemoryRouter>
          </CompareProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

const sampleProperty: Property = {
  _id: 'prop-1',
  title: 'Sunlit 3 BHK Residence in Pali Hill',
  slug: 'sunlit-3-bhk-pali-hill',
  description: 'Spacious sunlit apartment.',
  purpose: 'sale',
  propertyType: 'apartment',
  price: 48500000,
  pricePerSqFt: 33448,
  location: {
    address: '14 Pali Mala Road',
    locality: 'Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400050',
    coordinates: { type: 'Point', coordinates: [72.8265, 19.0607] },
  },
  specs: {
    bhk: 3,
    bathrooms: 3,
    balconies: 2,
    carpetArea: 1450,
    furnishing: 'semi-furnished',
    parking: 2,
  },
  amenities: ['Parking', 'Lift'],
  possessionStatus: 'ready_to_move',
  reraNumber: 'P51800031902',
  images: [],
  owner: { _id: 'owner-1', name: 'Vikram Rao', role: 'agent' },
  status: 'active',
  isFeatured: true,
  viewsCount: 42,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('Stages 2–5 Marketplace Components', () => {
  it('renders PropertyCard with INR Crores formatting, BHK, carpet area, and RERA badge', async () => {
    wrap(<PropertyCard property={sampleProperty} />);
    expect(await screen.findByText(/Sunlit 3 BHK Residence in Pali Hill/i)).toBeInTheDocument();
    expect(screen.getByText(/₹4\.85 Cr/i)).toBeInTheDocument();
    expect(screen.getByText(/^3 BHK$/i)).toBeInTheDocument();
    expect(screen.getByText(/1,450 sq\.ft/i)).toBeInTheDocument();
    expect(screen.getByText(/^RERA$/i)).toBeInTheDocument();
  });

  it('shows graceful disabled state when AI Property Hub feature flag is off', async () => {
    wrap(<AIPropertyHubPage />);
    expect(
      await screen.findByRole('heading', { name: /AI Property Hub is currently disabled/i })
    ).toBeInTheDocument();
  });
});
