# Database Schema

The current MySQL 8 schema and synthetic demo data are in [`medical_report_companion_mysql.sql`](medical_report_companion_mysql.sql). The script creates the `medical_report_companion` database and 16 tables.

Running the full setup script again drops and recreates those tables before inserting the demo rows. Back up any local data before rerunning it.

## Reference images

- [Initial schema ERD](reference/initial-schema-erd.png)
- [Patient and caregiver workflow](reference/role-workflow.png)
- [Document extraction and verification flow](reference/document-extraction-flow.png)

## Current integration gaps

- The SQL does not include notification preference or support community post tables.
- External OCR, messaging, and calling integrations are not part of the database schema.
- The SQL includes only synthetic demo people and records. Keep any additional demo data synthetic.
