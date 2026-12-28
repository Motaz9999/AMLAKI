CREATE TYPE user_role AS ENUM (
    'admin',
    'owner',
    'tenant'
);

CREATE TYPE user_status AS ENUM (
    'active',
    'inactive',
    'suspended'
);

CREATE TYPE property_type as ENUM (
    'residential',
    'commercial',
    'other'
);

CREATE TYPE unit_status AS ENUM (
    'available',
    'occupied',
    'maintenance',
    'inactive'
);

CREATE TYPE payment_frequency AS ENUM (
    'monthly',
    'quarterly',
    'semi_annually',
    'annually'
);

CREATE TYPE lease_status AS ENUM (
    'pending',
    'active',
    'expired',
    'terminated',
    'cancelled'
);

CREATE TYPE invoice_status AS ENUM (
    'unpaid',
    'partially_paid',
    'paid'
);

CREATE TYPE payment_method AS ENUM (
    'cash',
    'bank_transfer',
    'card',
    'cliq',
    'other'
);