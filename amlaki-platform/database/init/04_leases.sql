CREATE TABLE leases (
    lease_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    owner_id UUID NOT NULL,
    tenant_id UUID NOT NULL,
    unit_id UUID NOT NULL,

    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    termination_date DATE DEFAULT NULL,

    rent_amount NUMERIC(12, 3) NOT NULL,
    payment_frequency payment_frequency NOT NULL,

    status lease_status NOT NULL DEFAULT 'pending',

    CONSTRAINT fk_lease_owner
        FOREIGN KEY (owner_id)
        REFERENCES owners(owner_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_lease_tenant
        FOREIGN KEY (tenant_id)
        REFERENCES tenants(tenant_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_lease_unit
        FOREIGN KEY (unit_id)
        REFERENCES units(unit_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_lease_termination_status
    CHECK (
        (status = 'terminated' AND termination_date IS NOT NULL)
        OR
        (status <> 'terminated' AND termination_date IS NULL)
    ),

    CONSTRAINT chk_lease_termination_date
    CHECK (
        termination_date IS NULL
        OR (
            termination_date > start_date
            AND termination_date < end_date
        )
    ),

    CONSTRAINT chk_lease_dates
        CHECK (end_date > start_date),

    CONSTRAINT chk_lease_rent
        CHECK (rent_amount > 0),

    CONSTRAINT excl_overlapping_leases
    EXCLUDE USING gist (
        unit_id WITH =,
        daterange(
            start_date,
            COALESCE(termination_date, end_date),
            '[)'
        ) WITH &&
    )
    WHERE (status <> 'cancelled')
);


