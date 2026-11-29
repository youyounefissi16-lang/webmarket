### Screenshots

Save every capture in [`docs/screenshots/`](docs/screenshots/) using the file names
below, so the README and the submission stay in sync.

**Postman / Thunder Client**

| File | Request |
|---|---|
| ![01-register-201.png](screenshots/01-register-201.png) | Register a new user → 201 with a JWT |
| ![02-login-200.png](screenshots/02-login-200.png) | Login → 200 with a JWT |
| ![03-create-201.png](screenshots/03-create-201.png) | Protected create → 201 |
| ![04-update-200.png](screenshots/04-update-200.png) | Protected update → 200 |
| ![05-delete-200.png](screenshots/05-delete-200.png) | Protected delete → 200 |
| ![06-unauthorized-401.png](screenshots/06-unauthorized-401.png) | Create without token → 401 |
| ![07-rate-limit-429.png](screenshots/07-rate-limit-429.png) | Sixth login in 15 min → 429 |

**User interface**

| File | Screen |
|---|---|
| ![08-catalog.png](screenshots/08-catalog.png) | Catalog loaded from MongoDB (no fallback banner) |
| ![09-product-form.png](screenshots/09-product-form.png) | Add / edit product dialog |
| ![10-after-crud.png](screenshots/10-after-crud.png) | Catalog after a create, update or delete |

### Manual UI checklist