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