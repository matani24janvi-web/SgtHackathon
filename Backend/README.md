# Backend

This folder is reserved for the Java + Spring Boot backend. The backend source structure has intentionally not been created yet.

Before implementation, agree on the endpoint names, request/response JSON, authentication behavior, and database relationships in [`../docs/frontend-backend-contract.md`](../docs/frontend-backend-contract.md) and [`../docs/schema-notes.md`](../docs/schema-notes.md).

When the problem statement and contract are confirmed, add the Spring Boot project here and implement one feature at a time. Keep controller methods focused on HTTP input/output, service methods focused on application rules, and repositories focused on database access. Add a short flow-guide comment above functions to show the next layer they call.
