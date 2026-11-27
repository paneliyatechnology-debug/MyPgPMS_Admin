'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { propertyService } from '@/services/property.service';
import { Property } from '@/types/property';
import { PgRegistrationWizard } from '@/components/modules/properties/pg-registration-wizard';
import { BrandLoader } from '@/components/ui/brand-loader';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';

export default function EditPgPage() {
  const params = useParams();
  const pgId = Number(params?.id);
  const isValidId = Boolean(pgId && !Number.isNaN(pgId));
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(isValidId);

  useEffect(() => {
    if (!isValidId) return;

    let isMounted = true;
    propertyService
      .getPropertyById(pgId)
      .then((res) => {
        if (isMounted) {
          setProperty(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [pgId, isValidId]);

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <BrandLoader message="Loading PG details..." />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="space-y-6">
        <PageHeader
          backHref="/properties"
          title="Edit PG Facility"
          subtitle="Return to Properties Management"
        />
        <div className="bg-white rounded-2xl border border-gray-100 p-8">
          <EmptyState
            title="PG Facility Not Found"
            description="The requested PG property could not be found or may have been removed."
          />
        </div>
      </div>
    );
  }

  return <PgRegistrationWizard property={property} isEdit />;
}
