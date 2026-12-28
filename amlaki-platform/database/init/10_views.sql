CREATE VIEW vw_invoice_details AS
SELECT
    ri.invoice_id,
    ri.lease_id,
    l.owner_id,
    l.tenant_id,
    l.unit_id,

    ri.period_start,
    ri.period_end,

    ri.amount_due,

    COALESCE(p.total_paid, 0) AS total_paid,

    ri.amount_due - COALESCE(p.total_paid, 0)
        AS outstanding_balance,

    ri.status AS payment_status,

    CASE
        WHEN ri.status = 'paid'
            THEN 'settled'

        WHEN CURRENT_DATE < ri.period_start
            THEN 'not_due'

        WHEN CURRENT_DATE >= ri.period_end
            THEN 'overdue'

        ELSE 'due'
    END AS billing_status,

    ri.created_at

FROM rent_invoices ri

JOIN leases l
    ON ri.lease_id = l.lease_id

LEFT JOIN (
    SELECT
        invoice_id,
        SUM(amount) AS total_paid
    FROM payments
    GROUP BY invoice_id
) p
    ON ri.invoice_id = p.invoice_id;

CREATE VIEW vw_outstanding_invoices AS
SELECT *
FROM vw_invoice_details
WHERE outstanding_balance > 0
  AND billing_status IN ('due', 'overdue');

CREATE VIEW vw_tenant_financial_summary AS
SELECT
    t.tenant_id,
    t.owner_id,

    COUNT(i.invoice_id) AS total_invoices,

    COALESCE(SUM(i.amount_due), 0)
        AS total_invoiced,

    COALESCE(SUM(i.total_paid), 0)
        AS total_paid,

    COALESCE(SUM(i.outstanding_balance), 0)
        AS total_outstanding,

    COALESCE(
        SUM(i.outstanding_balance)
        FILTER (WHERE i.billing_status = 'due'),
        0
    ) AS total_due,

    COALESCE(
        SUM(i.outstanding_balance)
        FILTER (WHERE i.billing_status = 'overdue'),
        0
    ) AS total_overdue

FROM tenants t

LEFT JOIN vw_invoice_details i
    ON t.tenant_id = i.tenant_id

GROUP BY
    t.tenant_id,
    t.owner_id;

CREATE VIEW vw_owner_financial_summary AS
SELECT
    o.owner_id,

    COUNT(i.invoice_id) AS total_invoices,

    COUNT(DISTINCT i.tenant_id)
        AS billed_tenants,

    COALESCE(SUM(i.amount_due), 0)
        AS total_invoiced,

    COALESCE(SUM(i.total_paid), 0)
        AS total_received,

    COALESCE(SUM(i.outstanding_balance), 0)
        AS total_outstanding,

    COALESCE(
        SUM(i.outstanding_balance)
        FILTER (WHERE i.billing_status = 'due'),
        0
    ) AS total_due,

    COALESCE(
        SUM(i.outstanding_balance)
        FILTER (WHERE i.billing_status = 'overdue'),
        0
    ) AS total_overdue

FROM owners o

LEFT JOIN vw_invoice_details i
    ON o.owner_id = i.owner_id

GROUP BY o.owner_id;

CREATE VIEW vw_payment_history AS
SELECT
    p.payment_id,
    p.invoice_id,

    ri.lease_id,

    l.owner_id,
    l.tenant_id,
    l.unit_id,

    p.amount,
    p.payment_date,
    p.method,
    p.reference_number,
    p.notes,
    p.created_at,

    ri.period_start,
    ri.period_end

FROM payments p

JOIN rent_invoices ri
    ON p.invoice_id = ri.invoice_id

JOIN leases l
    ON ri.lease_id = l.lease_id;

