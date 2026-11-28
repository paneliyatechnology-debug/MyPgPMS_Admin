'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Property } from '@/types/property';
import { propertyService } from '@/services/property.service';
import { PageHeader } from '@/components/ui/page-header';
import { FormInput } from '@/components/ui/form-input';
import { FormPasswordInput } from '@/components/ui/password-input';
import { RadioGroup } from '@/components/ui/radio-group';
import { PhotoUpload } from '@/components/ui/photo-upload';
import { Button } from '@/components/ui/button';
import { toast } from '@/lib/toast';

interface PgRegistrationWizardProps {
  property?: Property | null;
  isEdit?: boolean;
}

const STEPS = [
  { id: 1, title: 'Owner Details', subtitle: 'Basic info & credentials' },
  { id: 2, title: 'PG & Location', subtitle: 'Facility details & address' },
  { id: 3, title: 'Capacity & Rules', subtitle: 'Rooms, amenities & logo' },
  { id: 4, title: 'Banking & Settlement', subtitle: 'UPI ID & bank account' },
] as const;

const SUGGESTED_AMENITIES = [
  'Wi-Fi',
  'AC',
  'Meals',
  'Laundry',
  'CCTV',
  'Parking',
  'Power Backup',
  'Housekeeping',
  'RO Water',
  'Gym',
];

const parseAmenitiesText = (raw: Property['amenities']): string => {
  if (!raw) return '';
  if (Array.isArray(raw)) return raw.join(', ');
  return '';
};

export const PgRegistrationWizard: React.FC<PgRegistrationWizardProps> = ({
  property = null,
  isEdit = false,
}) => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Owner Details
  const [name, setName] = useState(property?.owner_name || '');
  const [email, setEmail] = useState(property?.owner_email || '');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState(property?.owner_phone || '');
  const [gender, setGender] = useState(property?.owner_gender || '');
  const [address, setAddress] = useState(property?.owner_address || '');
  const [profilePhotoFile, setProfilePhotoFile] = useState<File | null>(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState<string | null>(
    property?.owner_profile_photo_url || null
  );
  const [profilePhotoRemoved, setProfilePhotoRemoved] = useState(false);

  // Step 2: PG Facility & Location
  const [pgName, setPgName] = useState(property?.name || '');
  const [pgType, setPgType] = useState<Property['type']>(property?.type || 'coed');
  const [pgPhone, setPgPhone] = useState(property?.phone || '');
  const [pgAddress, setPgAddress] = useState(property?.address || '');
  const [pgCity, setPgCity] = useState(property?.city || '');
  const [pgState, setPgState] = useState(property?.state || '');
  const [pgPincode, setPgPincode] = useState(property?.pincode || '');
  const [status, setStatus] = useState<Property['status']>(property?.status || 'active');

  // Step 3: Capacity, Amenities & Rules
  const [totalRooms, setTotalRooms] = useState(
    property?.total_rooms !== undefined ? String(property.total_rooms) : ''
  );
  const [totalBeds, setTotalBeds] = useState(
    property?.total_beds !== undefined ? String(property.total_beds) : ''
  );
  const [amenitiesText, setAmenitiesText] = useState(parseAmenitiesText(property?.amenities ?? null));
  const [rules, setRules] = useState(property?.rules || '');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(property?.logo_url || null);
  const [logoRemoved, setLogoRemoved] = useState(false);

  // Step 4: Settlement & Banking
  const [pgUpiId, setPgUpiId] = useState(property?.bank_details?.pg_upi_id || '');
  const [pgBankName, setPgBankName] = useState(property?.bank_details?.pg_bank_name || '');
  const [pgAccountNumber, setPgAccountNumber] = useState(
    property?.bank_details?.pg_account_number || ''
  );
  const [pgIfscCode, setPgIfscCode] = useState(property?.bank_details?.pg_ifsc_code || '');
  const [pgAccountHolderName, setPgAccountHolderName] = useState(
    property?.bank_details?.pg_account_holder_name || ''
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const readFilePreview = (file: File, setter: (url: string) => void) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setter(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const selectedAmenities = amenitiesText
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  const toggleAmenity = (amenity: string) => {
    const exists = selectedAmenities.some((a) => a.toLowerCase() === amenity.toLowerCase());
    const next = exists
      ? selectedAmenities.filter((a) => a.toLowerCase() !== amenity.toLowerCase())
      : [...selectedAmenities, amenity];
    setAmenitiesText(next.join(', '));
  };

  const phoneRegex = /^(\+91[-\s]?)?[6-9]\d{9}$/;

  const validateStep = (step: number): boolean => {
    const errs: Record<string, string> = {};

    if (step === 1) {
      if (!name.trim() || name.trim().length < 2) {
        errs.name = 'Owner name must be at least 2 characters';
      }
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        errs.email = 'Valid owner email is required';
      }
      if (!phone.trim() || !phoneRegex.test(phone.trim())) {
        errs.phone = 'Valid 10-digit owner phone number is required';
      }
      if (!isEdit && password.trim() && password.trim().length < 6) {
        errs.password = 'Password must be at least 6 characters if provided';
      }
    }

    if (step === 2) {
      if (!pgName.trim() || pgName.trim().length < 2) {
        errs.pgName = 'PG name must be at least 2 characters';
      }
      if (pgPhone.trim() && !phoneRegex.test(pgPhone.trim())) {
        errs.pgPhone = 'Valid 10-digit PG contact phone is required';
      }
      if (!pgAddress.trim() || pgAddress.trim().length < 3) {
        errs.pgAddress = 'PG address must be at least 3 characters';
      }
      if (!pgCity.trim() || pgCity.trim().length < 2) {
        errs.pgCity = 'PG city is required';
      }
      if (!pgState.trim() || pgState.trim().length < 2) {
        errs.pgState = 'PG state is required';
      }
      if (!/^[1-9][0-9]{5}$/.test(pgPincode.trim())) {
        errs.pgPincode = 'Valid 6-digit Indian PIN code is required';
      }
    }

    if (step === 3) {
      if (totalRooms.trim() && (Number(totalRooms) < 0 || !Number.isInteger(Number(totalRooms)))) {
        errs.totalRooms = 'Total rooms must be a non-negative integer';
      }
      if (totalBeds.trim() && (Number(totalBeds) < 0 || !Number.isInteger(Number(totalBeds)))) {
        errs.totalBeds = 'Total beds must be a non-negative integer';
      }
    }

    if (step === 4) {
      if (pgUpiId.trim() && pgUpiId.trim().length < 3) {
        errs.pgUpiId = 'UPI ID must be at least 3 characters';
      }
      if (pgBankName.trim() && pgBankName.trim().length < 2) {
        errs.pgBankName = 'Bank name must be at least 2 characters';
      }
      if (pgAccountNumber.trim() && pgAccountNumber.trim().length < 6) {
        errs.pgAccountNumber = 'Account number must be at least 6 characters';
      }
      if (pgIfscCode.trim() && pgIfscCode.trim().length < 4) {
        errs.pgIfscCode = 'IFSC code must be at least 4 characters';
      }
      if (pgAccountHolderName.trim() && pgAccountHolderName.trim().length < 2) {
        errs.pgAccountHolderName = 'Account holder name must be at least 2 characters';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateAllSteps = (): number | null => {
    for (const s of [1, 2, 3, 4]) {
      if (!validateStep(s)) return s;
    }
    return null;
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) return;
    setCurrentStep((prev) => Math.min(4, prev + 1));
  };

  const handlePrev = () => {
    setErrors({});
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleStepClick = (targetStep: number) => {
    if (targetStep === currentStep) return;
    if (targetStep < currentStep || isEdit) {
      setErrors({});
      setCurrentStep(targetStep);
      return;
    }
    // Validate intermediate steps before jumping forward on creation
    for (let s = currentStep; s < targetStep; s += 1) {
      if (!validateStep(s)) {
        setCurrentStep(s);
        return;
      }
    }
    setCurrentStep(targetStep);
  };

  const buildFormData = (): FormData => {
    const formData = new FormData();

    if (isEdit && property) {
      formData.append('pg_id', String(property.id));
      formData.append('status', status);
    }

    formData.append('name', name.trim());
    formData.append('email', email.trim());
    if (!isEdit) {
      formData.append('password', password.trim());
    }
    formData.append('phone', phone.trim());

    if (gender) {
      formData.append('gender', gender);
    } else if (isEdit) {
      formData.append('gender', 'null');
    }

    if (address.trim()) {
      formData.append('address', address.trim());
    } else if (isEdit) {
      formData.append('address', 'null');
    }

    if (profilePhotoFile) {
      formData.append('profile_photo', profilePhotoFile);
    } else if (isEdit && profilePhotoRemoved) {
      formData.append('profile_photo', 'null');
    }

    formData.append('pg_name', pgName.trim());
    formData.append('pg_type', pgType);
    if (pgPhone.trim()) {
      formData.append('pg_phone', pgPhone.trim());
    } else if (isEdit) {
      formData.append('pg_phone', 'null');
    }
    formData.append('pg_address', pgAddress.trim());
    formData.append('pg_city', pgCity.trim());
    formData.append('pg_state', pgState.trim());
    formData.append('pg_pincode', pgPincode.trim());
    formData.append('total_rooms', totalRooms.trim() || '0');
    formData.append('total_beds', totalBeds.trim() || '0');
    formData.append('amenities', JSON.stringify(selectedAmenities));

    if (rules.trim()) {
      formData.append('rules', rules.trim());
    } else if (isEdit) {
      formData.append('rules', 'null');
    }

    if (logoFile) {
      formData.append('logo', logoFile);
    } else if (isEdit && logoRemoved) {
      formData.append('logo', 'null');
    }

    formData.append('pg_upi_id', pgUpiId.trim() || (isEdit ? 'null' : ''));
    formData.append('pg_bank_name', pgBankName.trim() || (isEdit ? 'null' : ''));
    formData.append('pg_account_number', pgAccountNumber.trim() || (isEdit ? 'null' : ''));
    formData.append('pg_ifsc_code', pgIfscCode.trim().toUpperCase() || (isEdit ? 'null' : ''));
    formData.append('pg_account_holder_name', pgAccountHolderName.trim() || (isEdit ? 'null' : ''));

    return formData;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const invalidStep = validateAllSteps();
    if (invalidStep !== null) {
      setCurrentStep(invalidStep);
      toast.error('Please complete the highlighted required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = buildFormData();
      if (isEdit) {
        await propertyService.updatePg(formData);
      } else {
        await propertyService.registerPg(formData);
      }
      router.push('/properties');
    } catch {
      // Backend error toast is displayed automatically by apiClient
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Header with Back Button */}
      <PageHeader
        backHref="/properties"
        backTitle="Back to Properties"
        title={isEdit ? `Edit PG Facility` : 'Register New PG'}
        subtitle={
          isEdit
            ? `Update owner profile and facility configuration for ${property?.name || 'this PG'}.`
            : 'Onboard a new PG owner and register their initial PG facility.'
        }
      />

      {/* Horizontal Stepper Bar */}
      <div className="bg-white rounded-2xl border border-gray-100/90 p-2 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {STEPS.map((step) => {
            const isActive = step.id === currentStep;
            const isCompleted = step.id < currentStep;

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handleStepClick(step.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-[#ebf7f2] border-[#b7e0cd] shadow-2xs'
                    : isCompleted
                    ? 'bg-gray-50/70 border-transparent hover:bg-gray-100/70'
                    : 'bg-white border-transparent hover:bg-gray-50/60'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                    isActive
                      ? 'bg-[#175c46] text-white'
                      : isCompleted
                      ? 'bg-[#175c46]/15 text-[#175c46]'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {isCompleted ? <i className="pi pi-check text-[11px] font-bold" /> : step.id}
                </span>
                <div className="min-w-0">
                  <div
                    className={`text-xs sm:text-[13px] font-bold truncate ${
                      isActive ? 'text-[#175c46]' : 'text-gray-800'
                    }`}
                  >
                    {step.title}
                  </div>
                  <div className="text-[11px] text-gray-400 truncate mt-0.5">{step.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Step Form Card */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white rounded-2xl border border-gray-100/90 p-5 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
      >
        {/* STEP 1: Owner Details */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                Owner Information & Credentials
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Enter the PG owner&apos;s personal details, contact number, and portal access credentials.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
              <div className="space-y-4">
                <FormInput
                  id="wizard-owner-name"
                  label="Owner Full Name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  placeholder="Enter owner's full name"
                  error={errors.name}
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput
                    id="wizard-owner-email"
                    label="Owner Email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    placeholder="Enter owner's email address"
                    error={errors.email}
                    required
                  />

                  <FormInput
                    id="wizard-owner-phone"
                    label="Owner Phone No."
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                    }}
                    placeholder="Enter 10-digit mobile number"
                    error={errors.phone}
                    required
                  />
                </div>

                {!isEdit && (
                  <FormPasswordInput
                    id="wizard-owner-password"
                    label="Owner Password (Optional — auto-generated if left blank)"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    placeholder="Enter password (min. 6 characters) or leave blank"
                    error={errors.password}
                  />
                )}

                <FormInput
                  id="wizard-owner-address"
                  label="Owner Residential Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter owner's residential address"
                />

                <RadioGroup
                  label="Gender"
                  name="owner-gender"
                  value={gender}
                  onChange={(val) => setGender(val)}
                  options={[
                    { label: 'Male', value: 'male' },
                    { label: 'Female', value: 'female' },
                    { label: 'Other', value: 'other' },
                  ]}
                />
              </div>

              <div>
                <PhotoUpload
                  label="Attach Profile photo"
                  optional
                  previewUrl={profilePhotoPreview}
                  file={profilePhotoFile}
                  shape="circle"
                  onSelectFile={(file) => {
                    setProfilePhotoFile(file);
                    setProfilePhotoRemoved(false);
                    readFilePreview(file, setProfilePhotoPreview);
                  }}
                  onRemove={() => {
                    setProfilePhotoFile(null);
                    setProfilePhotoPreview(null);
                    setProfilePhotoRemoved(true);
                  }}
                  onError={(msg) => toast.error(msg)}
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: PG Facility & Location */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                PG Facility & Address Details
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Configure the paying guest facility name, category, contact line, and full location.
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput
                  id="wizard-pg-name"
                  label="PG Facility Name"
                  value={pgName}
                  onChange={(e) => {
                    setPgName(e.target.value);
                    if (errors.pgName) setErrors((prev) => ({ ...prev, pgName: '' }));
                  }}
                  placeholder="Enter PG facility name"
                  error={errors.pgName}
                  required
                />

                <FormInput
                  id="wizard-pg-phone"
                  label="PG Contact Phone"
                  value={pgPhone}
                  onChange={(e) => {
                    setPgPhone(e.target.value);
                    if (errors.pgPhone) setErrors((prev) => ({ ...prev, pgPhone: '' }));
                  }}
                  placeholder="Enter 10-digit contact number"
                  error={errors.pgPhone}
                />
              </div>

              <RadioGroup
                label="Property Type"
                required
                name="pg-type"
                value={pgType}
                onChange={(val) => setPgType(val as Property['type'])}
                options={[
                  { label: 'Co-ed Living', value: 'coed' },
                  { label: 'Boys PG', value: 'boys' },
                  { label: 'Girls PG', value: 'girls' },
                  { label: 'Other', value: 'other' },
                ]}
              />

              <FormInput
                id="wizard-pg-address"
                label="PG Street Address"
                value={pgAddress}
                onChange={(e) => {
                  setPgAddress(e.target.value);
                  if (errors.pgAddress) setErrors((prev) => ({ ...prev, pgAddress: '' }));
                }}
                placeholder="Enter street address or landmark"
                error={errors.pgAddress}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormInput
                  id="wizard-pg-city"
                  label="City"
                  value={pgCity}
                  onChange={(e) => {
                    setPgCity(e.target.value);
                    if (errors.pgCity) setErrors((prev) => ({ ...prev, pgCity: '' }));
                  }}
                  placeholder="Enter city"
                  error={errors.pgCity}
                  required
                />

                <FormInput
                  id="wizard-pg-state"
                  label="State"
                  value={pgState}
                  onChange={(e) => {
                    setPgState(e.target.value);
                    if (errors.pgState) setErrors((prev) => ({ ...prev, pgState: '' }));
                  }}
                  placeholder="Enter state"
                  error={errors.pgState}
                  required
                />

                <FormInput
                  id="wizard-pg-pincode"
                  label="PIN Code"
                  value={pgPincode}
                  onChange={(e) => {
                    setPgPincode(e.target.value);
                    if (errors.pgPincode) setErrors((prev) => ({ ...prev, pgPincode: '' }));
                  }}
                  placeholder="Enter 6-digit PIN code"
                  error={errors.pgPincode}
                  required
                />
              </div>

              {isEdit && (
                <RadioGroup
                  label="Property Status"
                  name="pg-status"
                  value={status}
                  onChange={(val) => setStatus(val as Property['status'])}
                  options={[
                    { label: 'Active', value: 'active' },
                    { label: 'Under Review', value: 'under_review' },
                    { label: 'Suspended', value: 'suspended' },
                    { label: 'Inactive', value: 'inactive' },
                  ]}
                />
              )}
            </div>
          </div>
        )}

        {/* STEP 3: Capacity, Amenities & Logo */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                Capacity, Amenities & Branding
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Specify room and bed capacity, select available amenities, set house rules, and upload a PG logo.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput
                    id="wizard-total-rooms"
                    label="Total Rooms"
                    type="number"
                    value={totalRooms}
                    onChange={(e) => {
                      setTotalRooms(e.target.value);
                      if (errors.totalRooms) setErrors((prev) => ({ ...prev, totalRooms: '' }));
                    }}
                    placeholder="Enter total rooms (e.g. 25)"
                    error={errors.totalRooms}
                  />

                  <FormInput
                    id="wizard-total-beds"
                    label="Total Beds"
                    type="number"
                    value={totalBeds}
                    onChange={(e) => {
                      setTotalBeds(e.target.value);
                      if (errors.totalBeds) setErrors((prev) => ({ ...prev, totalBeds: '' }));
                    }}
                    placeholder="Enter total beds (e.g. 50)"
                    error={errors.totalBeds}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs sm:text-[13px] font-medium text-[#175c46] block">
                    Quick Amenities
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_AMENITIES.map((amenity) => {
                      const active = selectedAmenities.some(
                        (a) => a.toLowerCase() === amenity.toLowerCase()
                      );
                      return (
                        <button
                          key={amenity}
                          type="button"
                          onClick={() => toggleAmenity(amenity)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                            active
                              ? 'bg-[#e8f8f0] text-[#175c46] border-[#a7dfc4]'
                              : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          {active && <i className="pi pi-check text-[10px] mr-1.5" />}
                          {amenity}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <FormInput
                  id="wizard-amenities"
                  label="Amenities List (Comma separated)"
                  value={amenitiesText}
                  onChange={(e) => setAmenitiesText(e.target.value)}
                  placeholder="Enter amenities separated by commas (e.g. Wi-Fi, AC, Laundry)"
                />

                <div className="flex flex-col gap-1.5 w-full">
                  <label htmlFor="wizard-rules" className="text-xs sm:text-[13px] font-medium text-[#175c46]">
                    House Rules & Curfew Policy
                  </label>
                  <textarea
                    id="wizard-rules"
                    rows={3}
                    value={rules}
                    onChange={(e) => setRules(e.target.value)}
                    placeholder="Enter house rules, curfew timings, and visitor policies..."
                    className="p-inputtext w-full resize-none"
                  />
                </div>
              </div>

              <div>
                <PhotoUpload
                  label="Attach PG Logo"
                  optional
                  previewUrl={logoPreview}
                  file={logoFile}
                  shape="rounded"
                  onSelectFile={(file) => {
                    setLogoFile(file);
                    setLogoRemoved(false);
                    readFilePreview(file, setLogoPreview);
                  }}
                  onRemove={() => {
                    setLogoFile(null);
                    setLogoPreview(null);
                    setLogoRemoved(true);
                  }}
                  onError={(msg) => toast.error(msg)}
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Settlement & Banking */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                Settlement & Banking Information
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Configure optional UPI and bank account details for rent settlements and payouts.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                id="wizard-upi"
                label="PG UPI ID"
                value={pgUpiId}
                onChange={(e) => {
                  setPgUpiId(e.target.value);
                  if (errors.pgUpiId) setErrors((prev) => ({ ...prev, pgUpiId: '' }));
                }}
                placeholder="Enter UPI ID (e.g. username@bank)"
                error={errors.pgUpiId}
              />

              <FormInput
                id="wizard-bank-name"
                label="Bank Name"
                value={pgBankName}
                onChange={(e) => {
                  setPgBankName(e.target.value);
                  if (errors.pgBankName) setErrors((prev) => ({ ...prev, pgBankName: '' }));
                }}
                placeholder="Enter bank name"
                error={errors.pgBankName}
              />

              <FormInput
                id="wizard-account-no"
                label="Account Number"
                value={pgAccountNumber}
                onChange={(e) => {
                  setPgAccountNumber(e.target.value);
                  if (errors.pgAccountNumber) {
                    setErrors((prev) => ({ ...prev, pgAccountNumber: '' }));
                  }
                }}
                placeholder="Enter bank account number"
                error={errors.pgAccountNumber}
              />

              <FormInput
                id="wizard-ifsc"
                label="IFSC Code"
                value={pgIfscCode}
                onChange={(e) => {
                  setPgIfscCode(e.target.value);
                  if (errors.pgIfscCode) setErrors((prev) => ({ ...prev, pgIfscCode: '' }));
                }}
                placeholder="Enter 11-character IFSC code"
                error={errors.pgIfscCode}
              />

              <FormInput
                id="wizard-holder-name"
                label="Account Holder Name"
                value={pgAccountHolderName}
                onChange={(e) => {
                  setPgAccountHolderName(e.target.value);
                  if (errors.pgAccountHolderName) {
                    setErrors((prev) => ({ ...prev, pgAccountHolderName: '' }));
                  }
                }}
                placeholder="Enter account holder name"
                error={errors.pgAccountHolderName}
                containerClassName="sm:col-span-2"
              />
            </div>

            {/* Compact Pre-Submit Summary */}
            <div className="rounded-xl bg-[#f7fbf9] border border-emerald-100 p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-gray-500 block">Owner</span>
                <span className="font-bold text-gray-900 mt-0.5 block">{name || '—'}</span>
                <span className="text-gray-500">{email || '—'}</span>
              </div>
              <div>
                <span className="text-gray-500 block">PG Facility</span>
                <span className="font-bold text-gray-900 mt-0.5 block">{pgName || '—'}</span>
                <span className="text-gray-500 capitalize">
                  {pgType} • {pgCity || '—'}
                </span>
              </div>
              <div>
                <span className="text-gray-500 block">Capacity & Amenities</span>
                <span className="font-bold text-gray-900 mt-0.5 block">
                  {totalRooms || 0} Rooms • {totalBeds || 0} Beds
                </span>
                <span className="text-gray-500">{selectedAmenities.length} Amenities selected</span>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Navigation Footer */}
        <div className="pt-6 mt-6 border-t border-gray-100 flex items-center justify-between gap-3 flex-wrap">
          <div>
            {currentStep > 1 ? (
              <Button type="button" variant="outline" onClick={handlePrev} disabled={submitting}>
                <i className="pi pi-chevron-left text-xs" />
                <span>Previous</span>
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/properties')}
                disabled={submitting}
              >
                Cancel
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {isEdit && currentStep < 4 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => handleSubmit()}
                disabled={submitting}
              >
                {submitting ? 'Saving...' : 'Save Changes'}
              </Button>
            )}

            {currentStep < 4 ? (
              <Button type="button" variant="primary" onClick={handleNext}>
                <span>Continue</span>
                <i className="pi pi-chevron-right text-xs" />
              </Button>
            ) : (
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? 'Submitting...' : isEdit ? 'Update PG & Owner' : 'Register PG'}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};
