#!/bin/sh

set -eu

python3 <<'PY'
import os
import json

database = os.environ["POSTGRES_DB"]
username = os.environ["POSTGRES_USER"]
password = os.environ["POSTGRES_PASSWORD"]

def escape_pgpass(value):
    return value.replace("\\", "\\\\").replace(":", "\\:")

# Generate PostgreSQL password file
with open("/tmp/pgpass", "w") as file:
    file.write(":".join(map(escape_pgpass, [
        "db", "5432", database, username, password
    ])) + "\n")

os.chmod("/tmp/pgpass", 0o600)

# Generate pgAdmin server configuration
servers = {
    "Servers": {
        "1": {
            "Name": "AMLAKI",
            "Group": "Servers",
            "Host": "db",
            "Port": 5432,
            "MaintenanceDB": database,
            "Username": username,
            "SSLMode": "prefer",
            "PassFile": "/tmp/pgpass"
        }
    }
}

with open("/tmp/servers.json", "w") as file:
    json.dump(servers, file, indent=4)
PY

exec /entrypoint.sh