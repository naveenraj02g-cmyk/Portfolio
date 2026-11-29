# PortfolioClient

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.0.

## Portfolio API and database

The Angular portfolio reads profile, skills, projects, and experience from the ASP.NET API. Local Development uses `/api/portfolio`, proxied to the ASP.NET backend, and `(localdb)\\MSSQLLocalDB`. Production uses `src/environments/environment.production.ts`; set `apiBaseUrl` to the public API base URL, including `/api` (for example `https://<app-name>.azurewebsites.net/api`), then rebuild and redeploy the frontend.

Production should use Azure SQL and the App Service system-assigned managed identity. Set the App Service `ConnectionStrings__PortfolioDatabase` setting to a connection string like:

```text
Server=tcp:<sql-server>.database.windows.net,1433;Initial Catalog=<database>;Authentication=Active Directory Managed Identity;Encrypt=True;TrustServerCertificate=False;Connection Timeout=30;
```

Do not commit passwords or production connection strings. Grant the App Service managed identity access to the Azure SQL database. The application applies EF Core migrations and seeds the portfolio at production startup; its identity needs permission to apply schema changes and write the initial seed. In Development, the existing LocalDB schema is kept with `EnsureCreated` so local data is not altered by the new migration history.

CORS reads `Cors:AllowedOrigins` from configuration. The default allows the Vercel URL supplied for this project; override it for your Vercel custom domain or changed project URL with the App Service setting `Cors__AllowedOrigins__0=https://your-domain`. Origins must be exact origins without a trailing slash. Development additionally allows the local Angular URLs.

For deployment: create an Azure SQL logical server/database and an App Service system-assigned managed identity. In the Azure SQL database, create a contained user for that identity and grant the roles needed to read portfolio data, seed the initial profile, and apply EF migrations. Configure `ConnectionStrings__PortfolioDatabase` and `Cors__AllowedOrigins__0` in App Service settings. After App Service is created, set `apiBaseUrl` in `src/environments/environment.production.ts` to `https://<app-name>.azurewebsites.net/api`, then rebuild and redeploy Vercel. No Azure resource or credential is created by this repository setup.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

From this directory, build the production application with:

```bash
npm ci
npm run build
```

The deployed static files, including `index.html`, are written to `dist/portfolio.client/browser/`.

## Deploying to Vercel

The repository-root `vercel.json` configures Vercel to install and build this Angular project from `portfolio.client`, publish `portfolio.client/dist/portfolio.client/browser`, and route SPA paths to `index.html`. Keep the Vercel Root Directory set to the repository root so it can read that config. If you instead set the Vercel Root Directory to `portfolio.client`, use `dist/portfolio.client/browser` as the Output Directory and move or adapt the Vercel config accordingly.

Vercel deploys the Angular static frontend only; it does not run the ASP.NET API or host its SQL Server database. The live portfolio API must be deployed separately and configured with a publicly reachable URL and production database before the page can load portfolio data.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
