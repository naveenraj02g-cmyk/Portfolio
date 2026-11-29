# PortfolioClient

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.0.

## Portfolio content

Profile details, skills, projects, and experience are stored in `src/app/portfolio-data.ts` and bundled with the Angular app. Update that file to change the portfolio content. The site has no API or database dependency, so it can be deployed as a static site without LocalDB, SQL Server, or Azure hosting.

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

The repository-root `vercel.json` configures Vercel to install and build this Angular project from `portfolio.client`, publish `portfolio.client/dist/portfolio.client/browser`, and route SPA paths to `index.html`. Keep the Vercel Root Directory set to the repository root so it can read that config. If you instead set the Vercel Root Directory to `portfolio.client`, use `dist/portfolio.client/browser` as the Output Directory and move or adapt the Vercel config accordingly. All portfolio content is bundled into the frontend, so no separate API or database deployment is required.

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
