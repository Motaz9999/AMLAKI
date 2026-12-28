CREATE TABLE properties (
    property_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL,

    property_name VARCHAR(150) NOT NULL,
    property_type property_type NOT NULL,

    city VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    -- Add photo

    CONSTRAINT fk_property_owner
        FOREIGN KEY (owner_id)
        REFERENCES owners(owner_id)
        ON DELETE RESTRICT
);

CREATE TABLE units (
    unit_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID NOT NULL,

    unit_number VARCHAR(50) NOT NULL,
    status unit_status NOT NULL DEFAULT 'available',

    CONSTRAINT fk_unit_property
        FOREIGN KEY (property_id)
        REFERENCES properties(property_id)
        ON DELETE RESTRICT,

    CONSTRAINT uq_property_unit_number
        UNIQUE (property_id, unit_number)
);