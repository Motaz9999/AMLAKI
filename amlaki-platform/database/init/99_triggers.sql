-- Trigger make sure admin is inserted into admin table only.
CREATE TRIGGER trg_validate_admin_role
BEFORE INSERT OR UPDATE ON admins
FOR EACH ROW
EXECUTE FUNCTION validate_user_role();

-- Trigger make sure owner is inserted into owner table only.
CREATE TRIGGER trg_validate_owner_role
BEFORE INSERT OR UPDATE ON owners
FOR EACH ROW
EXECUTE FUNCTION validate_user_role();

-- Trigger make sure tenant is inserted into tenant table only.
CREATE TRIGGER trg_validate_tenant_role
BEFORE INSERT OR UPDATE ON tenants
FOR EACH ROW
EXECUTE FUNCTION validate_user_role();

-- Trigger make sure role cannot be changed
CREATE TRIGGER trg_prevent_user_role_change
BEFORE UPDATE OF role ON users
FOR EACH ROW
EXECUTE FUNCTION prevent_user_role_change();

-- Trigger make sure lease belongs to the same owner
CREATE TRIGGER trg_validate_lease_ownership
BEFORE INSERT OR UPDATE ON leases
FOR EACH ROW
EXECUTE FUNCTION validate_lease_ownership();

-- Trigger make sure tenant owner cannot be changed
CREATE TRIGGER trg_prevent_tenant_ownership_change
BEFORE UPDATE OF owner_id ON tenants
FOR EACH ROW
EXECUTE FUNCTION prevent_ownership_change();

-- Trigger make sure property owner cannot be changed
CREATE TRIGGER trg_prevent_property_ownership_change
BEFORE UPDATE OF owner_id ON properties
FOR EACH ROW
EXECUTE FUNCTION prevent_ownership_change();

-- Trigger make sure unit's property cannot be changed
CREATE TRIGGER trg_prevent_unit_property_change
BEFORE UPDATE OF property_id ON units
FOR EACH ROW
EXECUTE FUNCTION prevent_ownership_change();

-- Trigger make sure correct status transitions
CREATE TRIGGER trg_validate_lease_status_transition
BEFORE INSERT OR UPDATE OF status ON leases
FOR EACH ROW
EXECUTE FUNCTION validate_lease_status_transition();

-- Trigger make sure lease details can only be changed when status is pending
CREATE TRIGGER trg_protect_lease_details
BEFORE UPDATE ON leases
FOR EACH ROW
EXECUTE FUNCTION protect_lease_details();

/* Trigger make sure a lease can only become active if its unit is available.
once the lease becomes active, the unit must automatically become occupied.*/
CREATE TRIGGER trg_occupy_unit_on_lease_activation
AFTER UPDATE OF status ON leases
FOR EACH ROW
WHEN (
    OLD.status = 'pending'
    AND NEW.status = 'active'
)
EXECUTE FUNCTION occupy_unit_on_lease_activation();

-- Trigger guarantees correct status for unit when lease ends.
CREATE TRIGGER trg_release_unit_on_lease_end
AFTER UPDATE OF status ON leases
FOR EACH ROW
WHEN (
    OLD.status = 'active'
    AND NEW.status IN ('expired', 'terminated')
)
EXECUTE FUNCTION release_unit_on_lease_end();

/* Trigger prevent someone from manually marking a unit as available while 
it has an active lease, or marking it occupied when it has no active lease.*/
CREATE TRIGGER trg_validate_unit_status
BEFORE INSERT OR UPDATE OF status ON units
FOR EACH ROW
EXECUTE FUNCTION validate_unit_status();

/* Trigger allowing physical deletion only for pending leases.
all other leases should remain in the database for historical and financial purposes.*/
CREATE TRIGGER trg_prevent_lease_deletion
BEFORE DELETE ON leases
FOR EACH ROW
EXECUTE FUNCTION prevent_lease_deletion();

-- Trigger
CREATE TRIGGER trg_validate_invoice_period
BEFORE INSERT OR UPDATE OF
    lease_id,
    period_start,
    period_end,
    issue_date,
    status
ON rent_invoices
FOR EACH ROW
EXECUTE FUNCTION validate_invoice_period();

/* Trigger executes before inserting any payment.
if a business rule is violated, PostgreSQL rejects the insertion. */
CREATE TRIGGER trg_validate_payment
BEFORE INSERT ON invoice_payments
FOR EACH ROW
EXECUTE FUNCTION validate_payment();


-- Trigger to update status of invoice payment.
CREATE TRIGGER trg_update_invoice_payment_status
AFTER INSERT ON payments
FOR EACH ROW
EXECUTE FUNCTION update_invoice_payment_status();

-- Trigger makes payment records immutable after insertion.
CREATE TRIGGER trg_protect_payment_records
BEFORE UPDATE OR DELETE ON payments
FOR EACH ROW
EXECUTE FUNCTION protect_payment_records();

-- Trigger verifys that the new status matches actual payments
CREATE TRIGGER trg_protect_invoice_records
BEFORE UPDATE OR DELETE ON rent_invoices
FOR EACH ROW
EXECUTE FUNCTION protect_invoice_records();