---------------------------------------------------------------------
/* Critical function used with ASP.NET Core Background Service to
automatically expire and activate leases */
---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION process_lease_lifecycle()
RETURNS TABLE (
    expired_count INTEGER,
    cancelled_count INTEGER,
    activated_count INTEGER
)
LANGUAGE plpgsql
AS $$
BEGIN
    -- Prevent multiple scheduler instances from
    -- processing the lifecycle simultaneously.
    PERFORM pg_advisory_xact_lock(5001);

    -- 1. Expire completed active leases.
    UPDATE leases
    SET status = 'expired'
    WHERE status = 'active'
      AND end_date <= CURRENT_DATE;

    GET DIAGNOSTICS expired_count = ROW_COUNT;


    -- 2. Cancel pending leases that missed
    -- their entire rental period.
    UPDATE leases
    SET status = 'cancelled'
    WHERE status = 'pending'
      AND end_date <= CURRENT_DATE;

    GET DIAGNOSTICS cancelled_count = ROW_COUNT;


    -- 3. Activate eligible pending leases.
    UPDATE leases l
    SET status = 'active'
    FROM units u
    WHERE l.unit_id = u.unit_id
      AND l.status = 'pending'
      AND l.start_date <= CURRENT_DATE
      AND l.end_date > CURRENT_DATE
      AND u.status = 'available';

    GET DIAGNOSTICS activated_count = ROW_COUNT;

    RETURN NEXT;
END;
$$;
---------------------------------------------------------------------
/* Critical function used with ASP.NET Core Background Service to
automatically add due invoices */
---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION generate_due_invoices()
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
    lease_record RECORD;
    billing_interval INTERVAL;
    billing_start DATE;
    billing_end DATE;
    effective_end DATE;

    period_number INTEGER;
    inserted_count INTEGER;
    generated_count INTEGER := 0;
BEGIN
    -- Prevent concurrent scheduler executions.
    PERFORM pg_advisory_xact_lock(5002);

    FOR lease_record IN
        SELECT *
        FROM leases
        WHERE status IN ('active', 'expired', 'terminated')
        ORDER BY lease_id
        FOR SHARE
    LOOP

        billing_interval := CASE lease_record.payment_frequency
            WHEN 'monthly' THEN INTERVAL '1 month'
            WHEN 'quarterly' THEN INTERVAL '3 months'
            WHEN 'semi_annually' THEN INTERVAL '6 months'
            WHEN 'annually' THEN INTERVAL '12 months'
        END;

        effective_end := COALESCE(
            lease_record.termination_date,
            lease_record.end_date
        );

        billing_start := lease_record.start_date;
        period_number := 0;

        WHILE billing_start <= CURRENT_DATE
          AND billing_start < effective_end
        LOOP

            period_number := period_number + 1;

            billing_end := LEAST(
                (
                    lease_record.start_date +
                    billing_interval * period_number
                )::DATE,
                lease_record.end_date
            );

            INSERT INTO rent_invoices (
                lease_id,
                period_start,
                period_end,
                amount_due,
                status
            )
            VALUES (
                lease_record.lease_id,
                billing_start,
                billing_end,
                lease_record.rent_amount,
                'unpaid'
            )
            ON CONFLICT (lease_id, period_start)
            DO NOTHING;

            GET DIAGNOSTICS inserted_count = ROW_COUNT;

            generated_count :=
                generated_count + inserted_count;

            billing_start := billing_end;

        END LOOP;

    END LOOP;

    RETURN generated_count;
END;
$$;