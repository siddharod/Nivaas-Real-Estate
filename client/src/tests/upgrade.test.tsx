import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import {
  calculateHomeLoanEmi,
  EmiCalculator,
} from '../components/property/EmiCalculator';
import { PropertyCard } from '../components/property/PropertyCard';
import { AuthProvider } from '../context/AuthContext';
import { CompareProvider } from '../context/CompareContext';
import { SocketProvider } from '../context/SocketContext';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { PriceIntelligencePage } from '../pages/PriceIntelligencePage';
import type { Property } from '../types/property';

vi.mock('../api/authApi', () => ({
  authApi: {
    getMe: vi.fn().mockRejectedValue(new Error('Unauthenticated')),
  },
}));

vi.mock('../api/marketplaceApi', () => ({
  analyticsApi: {
    getPriceIntelligence: vi.fn().mockResolvedValue({
      coverage: {
        totalSampleSize: 0,
        citiesCount: 0,
        localitiesCount: 0,
        insufficientData: true,
        disclaimer: 'Sample disclaimer.',
      },
      summary: { avgPrice: 0, avgPricePerSqFt: 0, avgCarpetArea: 0 },
      availableCities: [],
      localityStats: [],
      priceTrends: [],
      segmentComparison: [],
      budgetAnalysis: [],
    }),
  },
}));

function wrap(ui: React.ReactElement) {
  return render(
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <SocketProvider>
            <CompareProvider>
              <MemoryRouter>{ui}</MemoryRouter>
            </CompareProvider>
          </SocketProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('Upgraded UI & Calculation Tests', () => {
  it('calculates accurate home loan EMI and renders disclaimer', () => {
    const result = calculateHomeLoanEmi({
      principal: 5_000_000,
      annualRatePercent: 8.5,
      tenureYears: 20,
    });
    // Standard EMI for 50L at 8.5% for 20 years is ~₹43,391
    expect(result.emi).toBeGreaterThan(43000);
    expect(result.emi).toBeLessThan(43800);
    expect(result.totalRepayment).toBeGreaterThan(result.totalInterest);

    wrap(<EmiCalculator initialPropertyPrice={10_000_000} />);
    expect(screen.getByText(/Home Loan EMI Calculator/i)).toBeInTheDocument();
    expect(
      screen.getByText(/does not constitute a loan offer/i)
    ).toBeInTheDocument();
  });

  it('shows Nivaas Verified badge separately from RERA only when verified', () => {
    const verifiedProp: Property = {
      _id: 'p-ver',
      title: 'Verified Residence',
      slug: 'verified-residence',
      description: 'Verified home',
      purpose: 'sale',
      propertyType: 'apartment',
      price: 15000000,
      pricePerSqFt: 15000,
      location: {
        address: '10 Main St',
        locality: 'Powai',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400076',
        coordinates: { type: 'Point', coordinates: [72.9, 19.1] },
      },
      specs: {
        bhk: 2,
        bathrooms: 2,
        balconies: 1,
        carpetArea: 1000,
        furnishing: 'semi-furnished',
        parking: 1,
      },
      amenities: ['Parking'],
      possessionStatus: 'ready_to_move',
      reraNumber: 'P51800049100',
      nivaasVerification: {
        status: 'verified',
        documents: [],
        history: [],
      },
      images: [],
      owner: { _id: 'o-1', name: 'Advisor', role: 'agent' },
      status: 'active',
      isFeatured: false,
      viewsCount: 10,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    wrap(<PropertyCard property={verifiedProp} />);
    expect(screen.getByText(/^Nivaas Verified$/i)).toBeInTheDocument();
    expect(screen.getByText(/^RERA$/i)).toBeInTheDocument();
  });

  it('renders honest insufficient-data empty state on Price Intelligence page', async () => {
    wrap(<PriceIntelligencePage />);
    expect(
      await screen.findByRole('heading', {
        name: /Insufficient data for selected filters/i,
      })
    ).toBeInTheDocument();
  });
});
