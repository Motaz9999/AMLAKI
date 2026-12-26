CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,

    email CITEXT NOT NULL UNIQUE,
    phone VARCHAR(20),

    password_hash TEXT NOT NULL,

    role user_role NOT NULL,
    status user_status NOT NULL DEFAULT 'active',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

	CONSTRAINT chk_users_email_length
		CHECK (CHAR_LENGTH(email) <= 255)
);

CREATE TABLE admins (
    admin_id UUID PRIMARY KEY,

    CONSTRAINT fk_admin_user
        FOREIGN KEY (admin_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);

CREATE TABLE owners (
    owner_id UUID PRIMARY KEY,

    CONSTRAINT fk_owner_user
        FOREIGN KEY (owner_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);

CREATE TABLE tenants (
    tenant_id UUID PRIMARY KEY,
    owner_id UUID NOT NULL,

    CONSTRAINT fk_tenant_user
        FOREIGN KEY (tenant_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_tenant_owner
        FOREIGN KEY (owner_id)
        REFERENCES owners(owner_id)
        ON DELETE RESTRICT
);