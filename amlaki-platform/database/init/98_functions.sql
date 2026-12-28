-------------------------------------------------------------------
CREATE OR REPLACE FUNCTION prevent_ownership_change()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    CASE TG_TABLE_NAME

        WHEN 'tenants' THEN
            IF NEW.owner_id IS DISTINCT FROM OLD.owner_id THEN
                RAISE EXCEPTION
                    'Tenant ownership cannot be changed';
            END IF;

        WHEN 'properties' THEN
            IF NEW.owner_id IS DISTINCT FROM OLD.owner_id THEN
                RAISE EXCEPTION
                    'Property ownership cannot be changed';
            END IF;

        WHEN 'units' THEN
            IF NEW.property_id IS DISTINCT FROM OLD.property_id THEN
                RAISE EXCEPTION
                    'A unit cannot be moved to another property';
            END IF;

    END CASE;

    RETURN NEW;
END;
$$;
-------------------------------------------------------------------
CREATE OR REPLACE FUNCTION validate_lease_ownership()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    tenant_owner_id UUID;
    unit_owner_id UUID;
BEGIN
    SELECT owner_id
    INTO tenant_owner_id
    FROM tenants
    WHERE tenant_id = NEW.tenant_id;

    SELECT p.owner_id
    INTO unit_owner_id
    FROM units u
    JOIN properties p
        ON p.property_id = u.property_id
    WHERE u.unit_id = NEW.unit_id;

    IF tenant_owner_id IS DISTINCT FROM NEW.owner_id THEN
        RAISE EXCEPTION
            'Tenant does not belong to the lease owner';
    END IF;

    IF unit_owner_id IS DISTINCT FROM NEW.owner_id THEN
        RAISE EXCEPTION
            'Unit does not belong to the lease owner';
    END IF;

    RETURN NEW;
END;
$$;
-------------------------------------------------------------------
CREATE OR REPLACE FUNCTION validate_user_role()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    target_user_id UUID;
    expected_role user_role;
    actual_role user_role;
BEGIN
    CASE TG_TABLE_NAME
        WHEN 'admins' THEN
            target_user_id := NEW.admin_id;
            expected_role := 'admin';

        WHEN 'owners' THEN
            target_user_id := NEW.owner_id;
            expected_role := 'owner';

        WHEN 'tenants' THEN
            target_user_id := NEW.tenant_id;
            expected_role := 'tenant';

        ELSE
            RAISE EXCEPTION 'Unsupported table: %', TG_TABLE_NAME;
    END CASE;

    SELECT role
    INTO actual_role
    FROM users
    WHERE user_id = target_user_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'User % does not exist', target_user_id;
    END IF;

    IF actual_role IS DISTINCT FROM expected_role THEN
        RAISE EXCEPTION
            'Invalid user role. Expected %, but found %',
            expected_role, actual_role;
    END IF;

    RETURN NEW;
END;
$$;
-------------------------------------------------------------------
CREATE OR REPLACE FUNCTION prevent_user_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
        RAISE EXCEPTION
            'User role cannot be changed from % to %',
            OLD.role, NEW.role;
    END IF;

    RETURN NEW;
END;
$$;
-------------------------------------------------------------------
CREATE OR REPLACE FUNCTION validate_lease_status_transition()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    -- New leases must start as pending.
    IF TG_OP = 'INSERT' THEN
        IF NEW.status <> 'pending' THEN
            RAISE EXCEPTION
                'New leases must have pending status';
        END IF;

        RETURN NEW;
    END IF;

    -- No status change.
    IF NEW.status = OLD.status THEN
        RETURN NEW;
    END IF;

    CASE OLD.status

        WHEN 'pending' THEN

            IF NEW.status NOT IN ('active', 'cancelled') THEN
                RAISE EXCEPTION
                    'Invalid transition from pending to %',
                    NEW.status;
            END IF;

            IF NEW.status = 'active' THEN
                IF CURRENT_DATE < NEW.start_date
                   OR CURRENT_DATE >= NEW.end_date THEN
                    RAISE EXCEPTION
                        'Lease cannot be activated outside its rental period';
                END IF;
            END IF;

        WHEN 'active' THEN

            IF NEW.status NOT IN ('expired', 'terminated') THEN
                RAISE EXCEPTION
                    'Invalid transition from active to %',
                    NEW.status;
            END IF;

            IF NEW.status = 'expired'
               AND CURRENT_DATE < NEW.end_date THEN
                RAISE EXCEPTION
                    'Lease cannot expire before its end date';
            END IF;

            IF NEW.status = 'terminated'
               AND (
                   NEW.termination_date IS NULL
                   OR NEW.termination_date > CURRENT_DATE
               ) THEN
                RAISE EXCEPTION
                    'A valid non-future termination date is required';
            END IF;

        WHEN 'expired', 'terminated', 'cancelled' THEN

            RAISE EXCEPTION
                'Cannot change the status of a % lease',
                OLD.status;

    END CASE;

    RETURN NEW;
END;
$$;
-------------------------------------------------------------------
CREATE OR REPLACE FUNCTION protect_lease_details()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF OLD.status <> 'pending'
       OR NEW.status <> 'pending' THEN

        IF NEW.owner_id IS DISTINCT FROM OLD.owner_id
           OR NEW.tenant_id IS DISTINCT FROM OLD.tenant_id
           OR NEW.unit_id IS DISTINCT FROM OLD.unit_id
           OR NEW.start_date IS DISTINCT FROM OLD.start_date
           OR NEW.end_date IS DISTINCT FROM OLD.end_date
           OR NEW.rent_amount IS DISTINCT FROM OLD.rent_amount
           OR NEW.payment_frequency
              IS DISTINCT FROM OLD.payment_frequency THEN

            RAISE EXCEPTION
                'Contractual details can only be modified while the lease remains pending';

        END IF;

    END IF;

    IF OLD.status = 'terminated'
       AND NEW.termination_date
           IS DISTINCT FROM OLD.termination_date THEN

        RAISE EXCEPTION
            'Historical termination date cannot be modified';

    END IF;

    RETURN NEW;
END;
$$;
-------------------------------------------------------------------
CREATE OR REPLACE FUNCTION occupy_unit_on_lease_activation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF OLD.status = 'pending'
       AND NEW.status = 'active' THEN

        UPDATE units
        SET status = 'occupied'
        WHERE unit_id = NEW.unit_id
          AND status = 'available';

        IF NOT FOUND THEN
            RAISE EXCEPTION
                'Cannot activate lease: Unit % is not available',
                NEW.unit_id;
        END IF;

    END IF;

    RETURN NEW;
END;
$$;
-------------------------------------------------------------------
CREATE OR REPLACE FUNCTION release_unit_on_lease_end()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF OLD.status = 'active'
       AND NEW.status IN ('expired', 'terminated') THEN

        UPDATE units
        SET status = 'available'
        WHERE unit_id = NEW.unit_id
          AND status = 'occupied'
          AND NOT EXISTS (
              SELECT 1
              FROM leases
              WHERE unit_id = NEW.unit_id
                AND status = 'active'
          );

    END IF;

    RETURN NEW;
END;
$$;
-------------------------------------------------------------------
CREATE OR REPLACE FUNCTION validate_unit_status()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    has_active_lease BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1
        FROM leases
        WHERE unit_id = NEW.unit_id
          AND status = 'active'
    )
    INTO has_active_lease;

    IF has_active_lease
       AND NEW.status <> 'occupied' THEN

        RAISE EXCEPTION
            'Unit % has an active lease and must remain occupied',
            NEW.unit_id;

    END IF;

    IF NOT has_active_lease
       AND NEW.status = 'occupied' THEN

        RAISE EXCEPTION
            'Unit % cannot be occupied without an active lease',
            NEW.unit_id;

    END IF;

    RETURN NEW;
END;
$$;
-------------------------------------------------------------------
CREATE OR REPLACE FUNCTION prevent_lease_deletion()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF OLD.status <> 'pending' THEN
        RAISE EXCEPTION
            'Cannot delete a lease with status %',
            OLD.status;
    END IF;

    RETURN OLD;
END;
$$;
-------------------------------------------------------------------
CREATE OR REPLACE FUNCTION validate_payment()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    invoice_record RECORD;
    total_paid NUMERIC;
    remaining_balance NUMERIC;
BEGIN
    -- Retrieve and lock the invoice.
    SELECT *
    INTO invoice_record
    FROM rent_invoices
    WHERE invoice_id = NEW.invoice_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'Invoice % does not exist',
            NEW.invoice_id;
    END IF;

    -- Reject payments for fully paid invoices.
    IF invoice_record.status = 'paid' THEN
        RAISE EXCEPTION
            'Invoice is already fully paid';
    END IF;

    -- Reject payments before the billing period.
    IF CURRENT_DATE < invoice_record.period_start THEN
        RAISE EXCEPTION
            'Invoice is not yet due';
    END IF;

    -- Validate payment date.
    IF NEW.payment_date > CURRENT_DATE THEN
        RAISE EXCEPTION
            'Payment date cannot be in the future';
    END IF;

    IF NEW.payment_date < invoice_record.period_start THEN
        RAISE EXCEPTION
            'Payment date cannot precede the billing period';
    END IF;

    -- Calculate previous payments.
    SELECT COALESCE(SUM(amount), 0)
    INTO total_paid
    FROM invoice_payments
    WHERE invoice_id = NEW.invoice_id;

    -- Calculate outstanding balance.
    remaining_balance :=
        invoice_record.amount_due - total_paid;

    -- Prevent overpayment.
    IF NEW.amount > remaining_balance THEN
        RAISE EXCEPTION
            'Payment exceeds remaining balance of % JOD',
            remaining_balance;
    END IF;

    RETURN NEW;
END;
$$;
-------------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_invoice_payment_status()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    invoice_amount NUMERIC;
    total_paid NUMERIC;
BEGIN
    -- Retrieve the original invoice amount.
    SELECT amount_due
    INTO invoice_amount
    FROM rent_invoices
    WHERE invoice_id = NEW.invoice_id
    FOR UPDATE;

    -- Calculate total payments, including the new payment.
    SELECT COALESCE(SUM(amount), 0)
    INTO total_paid
    FROM payments
    WHERE invoice_id = NEW.invoice_id;

    -- Update the invoice status.
    UPDATE rent_invoices
    SET status = CASE
        WHEN total_paid = 0
            THEN 'unpaid'::invoice_status

        WHEN total_paid < invoice_amount
            THEN 'partially_paid'::invoice_status

        ELSE 'paid'::invoice_status
    END
    WHERE invoice_id = NEW.invoice_id

    RETURN NEW;
END;
$$;
-------------------------------------------------------------------
CREATE OR REPLACE FUNCTION protect_payment_records()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION
        'Existing payment records cannot be modified or deleted';

    RETURN NULL;
END;
$$;
-------------------------------------------------------------------
CREATE OR REPLACE FUNCTION protect_invoice_records()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    total_paid NUMERIC;
    expected_status invoice_status;
BEGIN
    -- Prevent invoice deletion.
    IF TG_OP = 'DELETE' THEN
        RAISE EXCEPTION
            'Invoice records cannot be deleted';
    END IF;

    -- Protect original invoice details.
    IF NEW.invoice_id IS DISTINCT FROM OLD.invoice_id
        OR NEW.lease_id IS DISTINCT FROM OLD.lease_id
        OR NEW.period_start IS DISTINCT FROM OLD.period_start
        OR NEW.period_end IS DISTINCT FROM OLD.period_end
        OR NEW.amount_due IS DISTINCT FROM OLD.amount_due
        OR NEW.created_at IS DISTINCT FROM OLD.created_at
    THEN
        RAISE EXCEPTION
            'Original invoice details cannot be modified';
    END IF;

    -- Calculate actual payments.
    SELECT COALESCE(SUM(amount), 0)
    INTO total_paid
    FROM payments
    WHERE invoice_id = OLD.invoice_id;

    -- Determine the correct payment status.
    expected_status := CASE
        WHEN total_paid = 0
            THEN 'unpaid'::invoice_status

        WHEN total_paid < OLD.amount_due
            THEN 'partially_paid'::invoice_status

        ELSE 'paid'::invoice_status
    END;

    -- Reject inconsistent status changes.
    IF NEW.status IS DISTINCT FROM expected_status THEN
        RAISE EXCEPTION
            'Invalid invoice status. Expected status: %',
            expected_status;
    END IF;

    RETURN NEW;
END;
$$;
-------------------------------------------------------------------