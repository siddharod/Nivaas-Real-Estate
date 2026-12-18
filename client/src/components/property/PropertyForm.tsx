import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ImagePlus, Trash2 } from 'lucide-react';
import type { Property, PropertyImage } from '../../types/property';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';

const AMENITY_OPTIONS = [
  'Parking',
  'Gym',
  'Swimming Pool',
  'Power Backup',
  '24x7 Security',
  'Clubhouse',
  'Lift',
  'Garden',
  'CCTV',
  'Rainwater Harvesting',
  'Metro Connectivity',
];

const CITY_COORDINATE_PRESETS: Record<string, { lat: number; lng: number; state: string }> = {
  Mumbai: { lat: 19.076, lng: 72.8777, state: 'Maharashtra' },
  Thane: { lat: 19.2183, lng: 72.9781, state: 'Maharashtra' },
  Pune: { lat: 18.5204, lng: 73.8567, state: 'Maharashtra' },
  Bengaluru: { lat: 12.9716, lng: 77.5946, state: 'Karnataka' },
  Delhi: { lat: 28.6139, lng: 77.209, state: 'Delhi' },
  Gurugram: { lat: 28.4595, lng: 77.0266, state: 'Haryana' },
  Hyderabad: { lat: 17.385, lng: 78.4867, state: 'Telangana' },
  Chennai: { lat: 13.0827, lng: 80.2707, state: 'Tamil Nadu' },
};

const schema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(140),
  description: z
    .string()
    .trim()
    .min(20, 'Description must be at least 20 characters')
    .max(4000),
  purpose: z.enum(['sale', 'rent']),
  propertyType: z.enum(['apartment', 'villa', 'plot', 'commercial']),
  price: z.coerce.number().positive('Price must be greater than 0'),
  address: z.string().trim().min(5, 'Street address is required'),
  locality: z.string().trim().min(2, 'Locality is required'),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().trim().min(2, 'State is required'),
  pincode: z.string().regex(/^[1-9][0-9]{5}$/, 'Valid 6-digit Indian pincode required'),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  bhk: z.coerce.number().int().min(0).max(20),
  bathrooms: z.coerce.number().int().min(0).max(20),
  balconies: z.coerce.number().int().min(0).max(20),
  carpetArea: z.coerce.number().positive('Carpet area must be greater than 0'),
  builtUpArea: z.coerce.number().optional(),
  furnishing: z.enum(['unfurnished', 'semi-furnished', 'fully-furnished']),
  parking: z.coerce.number().int().min(0).max(20),
  floorNumber: z.coerce.number().optional(),
  totalFloors: z.coerce.number().optional(),
  facing: z.string().trim().optional(),
  possessionStatus: z.enum(['ready_to_move', 'under_construction']),
  reraNumber: z.string().trim().optional(),
});

type PropertyFormValues = z.infer<typeof schema>;

interface PropertyFormProps {
  initialProperty?: Property;
  onSubmitForm: (formData: FormData) => Promise<void>;
  submitLabel: string;
}

export function PropertyForm({
  initialProperty,
  onSubmitForm,
  submitLabel,
}: PropertyFormProps) {
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    initialProperty?.amenities ?? ['Parking', '24x7 Security']
  );
  const [existingImages, setExistingImages] = useState<PropertyImage[]>(
    initialProperty?.images ?? []
  );
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [newFilePreviews, setNewFilePreviews] = useState<string[]>([]);
  const [imageError, setImageError] = useState('');

  useEffect(() => {
    const urls = newFiles.map((file) => URL.createObjectURL(file));
    setNewFilePreviews(urls);
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [newFiles]);

  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PropertyFormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialProperty
      ? {
          title: initialProperty.title,
          description: initialProperty.description,
          purpose: initialProperty.purpose,
          propertyType: initialProperty.propertyType,
          price: initialProperty.price,
          address: initialProperty.location.address,
          locality: initialProperty.location.locality,
          city: initialProperty.location.city,
          state: initialProperty.location.state,
          pincode: initialProperty.location.pincode,
          latitude: initialProperty.location.coordinates.coordinates[1],
          longitude: initialProperty.location.coordinates.coordinates[0],
          bhk: initialProperty.specs.bhk,
          bathrooms: initialProperty.specs.bathrooms,
          balconies: initialProperty.specs.balconies,
          carpetArea: initialProperty.specs.carpetArea,
          builtUpArea: initialProperty.specs.builtUpArea,
          furnishing: initialProperty.specs.furnishing,
          parking: initialProperty.specs.parking,
          floorNumber: initialProperty.specs.floorNumber,
          totalFloors: initialProperty.specs.totalFloors,
          facing: initialProperty.specs.facing ?? '',
          possessionStatus: initialProperty.possessionStatus,
          reraNumber: initialProperty.reraNumber ?? '',
        }
      : {
          purpose: 'sale',
          propertyType: 'apartment',
          furnishing: 'semi-furnished',
          possessionStatus: 'ready_to_move',
          bhk: 2,
          bathrooms: 2,
          balconies: 1,
          parking: 1,
          city: 'Mumbai',
          state: 'Maharashtra',
          latitude: 19.076,
          longitude: 72.8777,
        },
  });

  const handleCityPreset = (cityName: string) => {
    const preset = CITY_COORDINATE_PRESETS[cityName];
    if (preset) {
      setValue('city', cityName);
      setValue('state', preset.state);
      setValue('latitude', preset.lat);
      setValue('longitude', preset.lng);
    }
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = Array.from(e.target.files ?? []);
    setImageError('');
    if (existingImages.length + newFiles.length + chosen.length > 4) {
      setImageError('You can attach at most 4 images per property.');
      return;
    }
    setNewFiles((prev) => [...prev, ...chosen]);
  };

  const onFormSubmit = async (values: PropertyFormValues) => {
    const formData = new FormData();
    formData.append('title', values.title);
    formData.append('description', values.description);
    formData.append('purpose', values.purpose);
    formData.append('propertyType', values.propertyType);
    formData.append('price', String(values.price));
    formData.append('possessionStatus', values.possessionStatus);
    if (values.reraNumber) formData.append('reraNumber', values.reraNumber);

    formData.append(
      'location',
      JSON.stringify({
        address: values.address,
        locality: values.locality,
        city: values.city,
        state: values.state,
        pincode: values.pincode,
        latitude: values.latitude,
        longitude: values.longitude,
      })
    );

    formData.append(
      'specs',
      JSON.stringify({
        bhk: values.bhk,
        bathrooms: values.bathrooms,
        balconies: values.balconies,
        carpetArea: values.carpetArea,
        builtUpArea: values.builtUpArea || undefined,
        furnishing: values.furnishing,
        parking: values.parking,
        floorNumber: values.floorNumber ?? undefined,
        totalFloors: values.totalFloors ?? undefined,
        facing: values.facing || undefined,
      })
    );

    formData.append('amenities', JSON.stringify(selectedAmenities));
    formData.append('existingImages', JSON.stringify(existingImages));

    for (const file of newFiles) {
      formData.append('images', file);
    }

    await onSubmitForm(formData);
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-8" noValidate>
      {/* Basic Information */}
      <section className="space-y-5 rounded-2xl border border-sand bg-surface p-6 shadow-card">
        <h2 className="font-serif text-xl font-semibold text-ink">1. Property Overview</h2>
        <Input
          label="Property Title"
          placeholder="Sunlit 3 BHK Residence in Bandra West"
          error={errors.title?.message}
          {...register('title')}
        />
        <div className="grid gap-5 sm:grid-cols-3">
          <Select label="Listing Purpose" error={errors.purpose?.message} {...register('purpose')}>
            <option value="sale">For Sale</option>
            <option value="rent">For Rent</option>
          </Select>
          <Select
            label="Property Type"
            error={errors.propertyType?.message}
            {...register('propertyType')}
          >
            <option value="apartment">Residential Apartment</option>
            <option value="villa">Villa</option>
            <option value="plot">Plot / Land</option>
            <option value="commercial">Commercial Space</option>
          </Select>
          <Input
            label="Price (INR ₹)"
            type="number"
            placeholder="9500000"
            helperText="Enter full amount in INR (e.g. 9500000 for ₹95 L)"
            error={errors.price?.message}
            {...register('price')}
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
            Detailed Description
          </label>
          <textarea
            rows={4}
            placeholder="Describe natural light, neighbourhood connectivity, floorplan highlights, and surroundings..."
            className="w-full rounded-lg border border-sand bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/30"
            {...register('description')}
          />
          {errors.description && (
            <p className="text-xs text-red-600 dark:text-red-400">
              {errors.description.message}
            </p>
          )}
        </div>
      </section>

      {/* Location */}
      <section className="space-y-5 rounded-2xl border border-sand bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-semibold text-ink">2. Location &amp; Map Coordinates</h2>
          <div className="flex flex-wrap gap-1.5">
            {Object.keys(CITY_COORDINATE_PRESETS).map((cityName) => (
              <button
                key={cityName}
                type="button"
                onClick={() => handleCityPreset(cityName)}
                className="rounded-full border border-sand bg-canvas px-2.5 py-1 text-xs text-muted hover:border-terracotta hover:text-ink"
              >
                {cityName}
              </button>
            ))}
          </div>
        </div>
        <Input
          label="Street Address / Project Name"
          placeholder="14 Pali Mala Road, Bandra West"
          error={errors.address?.message}
          {...register('address')}
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Locality"
            placeholder="Bandra West"
            error={errors.locality?.message}
            {...register('locality')}
          />
          <Input label="City" placeholder="Mumbai" error={errors.city?.message} {...register('city')} />
          <Input
            label="State"
            placeholder="Maharashtra"
            error={errors.state?.message}
            {...register('state')}
          />
          <Input
            label="Pincode"
            placeholder="400050"
            error={errors.pincode?.message}
            {...register('pincode')}
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Latitude"
            type="number"
            step="any"
            error={errors.latitude?.message}
            {...register('latitude')}
          />
          <Input
            label="Longitude"
            type="number"
            step="any"
            error={errors.longitude?.message}
            {...register('longitude')}
          />
        </div>
      </section>

      {/* Specifications */}
      <section className="space-y-5 rounded-2xl border border-sand bg-surface p-6 shadow-card">
        <h2 className="font-serif text-xl font-semibold text-ink">3. Specifications &amp; RERA</h2>
        <div className="grid gap-5 sm:grid-cols-3 lg:grid-cols-4">
          <Input label="BHK" type="number" error={errors.bhk?.message} {...register('bhk')} />
          <Input
            label="Bathrooms"
            type="number"
            error={errors.bathrooms?.message}
            {...register('bathrooms')}
          />
          <Input
            label="Balconies"
            type="number"
            error={errors.balconies?.message}
            {...register('balconies')}
          />
          <Input
            label="Parking Slots"
            type="number"
            error={errors.parking?.message}
            {...register('parking')}
          />
          <Input
            label="Carpet Area (sq.ft)"
            type="number"
            error={errors.carpetArea?.message}
            {...register('carpetArea')}
          />
          <Input
            label="Built-up Area (sq.ft)"
            type="number"
            error={errors.builtUpArea?.message}
            {...register('builtUpArea')}
          />
          <Select
            label="Furnishing Status"
            error={errors.furnishing?.message}
            {...register('furnishing')}
          >
            <option value="unfurnished">Unfurnished</option>
            <option value="semi-furnished">Semi-Furnished</option>
            <option value="fully-furnished">Fully-Furnished</option>
          </Select>
          <Select
            label="Possession Status"
            error={errors.possessionStatus?.message}
            {...register('possessionStatus')}
          >
            <option value="ready_to_move">Ready to Move</option>
            <option value="under_construction">Under Construction</option>
          </Select>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <Input
            label="Floor Number (Optional)"
            type="number"
            {...register('floorNumber')}
          />
          <Input
            label="Total Floors (Optional)"
            type="number"
            {...register('totalFloors')}
          />
          <Input
            label="RERA Registration Number"
            placeholder="P51800031902"
            {...register('reraNumber')}
          />
        </div>

        <div>
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted">
            Amenities
          </p>
          <div className="flex flex-wrap gap-2">
            {AMENITY_OPTIONS.map((amenity) => {
              const active = selectedAmenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => toggleAmenity(amenity)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-forest bg-forest text-white'
                      : 'border-sand bg-canvas text-ink hover:border-ink/40'
                  }`}
                >
                  {amenity}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Photos (up to 4) */}
      <section className="space-y-4 rounded-2xl border border-sand bg-surface p-6 shadow-card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold text-ink">
              4. Property Photography (Max 4 Images)
            </h2>
            <p className="text-xs text-muted">
              Uploaded securely via ImageKit CDN (JPG, PNG, WEBP up to 5 MB each).
            </p>
          </div>
          <span className="font-mono text-xs text-muted">
            {existingImages.length + newFiles.length} / 4
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          {existingImages.map((img) => (
            <div
              key={img.fileId}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-sand bg-subtle"
            >
              <img src={img.url} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() =>
                  setExistingImages((prev) =>
                    prev.filter((item) => item.fileId !== img.fileId)
                  )
                }
                aria-label="Remove existing image"
                className="absolute right-2 top-2 rounded-full bg-red-600 p-1.5 text-white shadow-sm"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          {newFiles.map((file, idx) => (
            <div
              key={`${file.name}-${idx}`}
              className="relative aspect-[4/3] overflow-hidden rounded-xl border border-sand bg-subtle"
            >
              <img
                src={newFilePreviews[idx] || ''}
                alt={file.name}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() =>
                  setNewFiles((prev) => prev.filter((_, i) => i !== idx))
                }
                aria-label="Remove selected image"
                className="absolute right-2 top-2 rounded-full bg-red-600 p-1.5 text-white shadow-sm"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          {existingImages.length + newFiles.length < 4 && (
            <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-sand bg-canvas text-center text-xs text-muted transition-colors hover:border-terracotta hover:text-ink">
              <ImagePlus className="mb-1.5 h-6 w-6 text-terracotta" />
              <span>Add Photos</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          )}
        </div>
        {imageError && <p className="text-xs text-red-600 dark:text-red-400">{imageError}</p>}
      </section>

      <div className="flex justify-end">
        <Button type="submit" size="lg" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
