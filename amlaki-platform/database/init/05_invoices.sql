CREATE TABLE rent_invoices (
    invoice_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    lease_id UUID NOT NULL,

    period_start DATE NOT NULL,
    period_end DATE NOT NULL,

    amount_due NUMERIC(12, 3) NOT NULL,

    status invoice_status NOT NULL DEFAULT 'unpaid',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_invoice_lease
        FOREIGN KEY (lease_id)
        REFERENCES leases(lease_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_invoice_amount
        CHECK (amount_due > 0),

    CONSTRAINT chk_invoice_period
        CHECK (period_end > period_start),

    CONSTRAINT uq_invoice_lease_period
        UNIQUE (lease_id, period_start),

    CONSTRAINT excl_overlapping_invoices
        EXCLUDE USING gist (
            lease_id WITH =,
            daterange(period_start, period_end, '[)') WITH &&
        )
);

CREATE TABLE invoice_payments (
    payment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    invoice_id UUID NOT NULL,

    amount NUMERIC(12, 3) NOT NULL,

    payment_date DATE NOT NULL DEFAULT CURRENT_DATE,

    method payment_method NOT NULL,

    reference_number VARCHAR(100),

    notes TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_payment_invoice
        FOREIGN KEY (invoice_id)
        REFERENCES rent_invoices(invoice_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_payment_amount
        CHECK (amount > 0)
);

CREATE INDEX idx_payments_invoice_id
ON invoice_payments(invoice_id);