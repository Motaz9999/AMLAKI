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

CREATE TRIGGER trg_validate_admin_role
BEFORE INSERT OR UPDATE ON admins
FOR EACH ROW
EXECUTE FUNCTION validate_user_role();

CREATE TRIGGER trg_validate_owner_role
BEFORE INSERT OR UPDATE ON owners
FOR EACH ROW
EXECUTE FUNCTION validate_user_role();

CREATE TRIGGER trg_validate_tenant_role
BEFORE INSERT OR UPDATE ON tenants
FOR EACH ROW
EXECUTE FUNCTION validate_user_role();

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

CREATE TRIGGER trg_prevent_user_role_change
BEFORE UPDATE OF role ON users
FOR EACH ROW
EXECUTE FUNCTION prevent_user_role_change();