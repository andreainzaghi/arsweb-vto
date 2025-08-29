# WebVTO - Multi-Brand Web Virtual Try-On Platform

This repository contains a React-based Virtual Try-On (VTO) web application that supports multiple brands. The application is configured to build and deploy different versions for each supported brand, each with its own styling, configuration, and deployment target.

## Supported Brands

The platform currently supports the following brands:

- **SAFILO**
- **ARSHADES**
- **BOSS**
- **HUGO**
- **YOU_AND_SAFILO**
- **SMITH**

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v14 or later)
- npm (v6 or later)
- Firebase CLI (for deployments)

## Project Structure

The project uses a configuration-based approach to support multiple brands:

- `scripts/` - Contains build and deployment scripts
  - `generate-config.js` - Generates brand-specific configurations
  - `enhance-html-config.js` - Creates brand-specific HTML templates
  - `build-all.js` - Builds the application for one or all brands
  - `deploy.js` - Deploys a specific brand to Firebase Hosting
  - `deploy-all.js` - Deploys all built brands to Firebase Hosting
  - `serve.js` - Locally serves a built brand for testing

- `temp/` - Temporary files used during the build process
  - `[brand]/staging/` - Contains generated configuration files for each brand

- `dist/` - Contains the built applications for each brand
  - `safilo/` - Built files for SAFILO
  - `arshades/` - Built files for ARSHADES
  - etc.

- `firebase/` - Firebase configuration files

## Available Commands

### Configuration Generation

```bash
# Generate configuration for all brands
npm run config:generate
# or
npm run config

# Generate configuration for a specific brand
npm run config:safilo
npm run config:arshades
npm run config:boss
npm run config:hugo
npm run config:youandsafilo
npm run config:smith
```

### HTML Template Generation

```bash
# Generate HTML templates for all brands
npm run html:enhance
```

### Building

```bash
# Build all brands
npm run build:all

# Build a specific brand
npm run build:safilo
npm run build:arshades
npm run build:boss
npm run build:hugo
npm run build:youandsafilo
npm run build:smith

# Standard React build (without brand-specific configuration)
npm run build
```

### Local Serving

```bash
# Serve the development version
npm start

# Serve a built brand for testing
npm run serve       # Will prompt for brand selection
npm run serve:safilo
npm run serve:arshades
npm run serve:boss
npm run serve:hugo
npm run serve:youandsafilo
npm run serve:smith
```

### Deployment

```bash
# Deploy all built brands to Firebase Hosting
npm run deploy

# Deploy a specific brand to Firebase Hosting
npm run deploy:safilo
npm run deploy:arshades
npm run deploy:boss
npm run deploy:hugo
npm run deploy:youandsafilo
npm run deploy:smith
```

## Build Process

The build process for each brand involves several steps:

1. **Configuration Generation**: Creates JavaScript configuration files specific to each brand
2. **HTML Template Generation**: Creates HTML templates specific to each brand
3. **Building**: Compiles the React application with brand-specific configuration
4. **Distribution**: Copies built files to brand-specific folders

### Build Flow Details

1. When you run `npm run build:all` or build for a specific brand:
   - The script first generates configuration files for each selected brand
   - It then creates HTML templates for each brand
   - For each brand, it:
     - Copies the brand-specific configuration to the source directory
     - Copies the brand-specific HTML template to the public directory
     - Builds the React application
     - Copies the build files to the brand's distribution folder

## Deployment Process

Deployment uses Firebase Hosting with multiple targets:

- Each brand is deployed to its own Firebase Hosting target
- The target URLs follow the pattern: `https://ars-[brand]-staging.web.app`

### Deployment Flow Details

1. When you run `npm run deploy` or deploy a specific brand:
   - The script checks if the build exists for the selected brand(s)
   - It prompts for confirmation before deploying
   - It deploys each build to its corresponding Firebase Hosting target

## Firebase Configuration

The project uses Firebase Hosting with multiple targets:

| Brand | Target | Catalogue URL | Glasses Url |
|-------|--------|-----|-----|
| SAFILO | ars-safilo-staging | https://ars-safilo-staging.web.app/?c=qmDTd8ciaSs31akT3Eqq |https://ars-safilo-staging.web.app/?c=qmDTd8ciaSs31akT3Eqq&m=spzxd3iwwcWohZvTje7f |
| ARSHADES | ars-arshades-staging | https://ars-arshades-staging.web.app/?c=rxnBLnp736gqjFBNLfdS |https://ars-arshades-staging.web.app/?c=rxnBLnp736gqjFBNLfdS&m=FXZ3itkCgQ1OKfq0o8F7 |
| BOSS | ars-boss-staging | https://ars-boss-staging.web.app/?c=9ZciJ8hkKMauc8DUp7Iz |https://ars-boss-staging.web.app/?c=9ZciJ8hkKMauc8DUp7Iz&m=5I9QRkd0UMcPfFaqXLZE |
| HUGO | ars-hugo-staging | https://ars-hugo-staging.web.app/?c=mMrAg0Pb41XuvtnU4Oui |https://ars-hugo-staging.web.app/?c=mMrAg0Pb41XuvtnU4Oui&m=h48yjYFywAWflhBmAUD4 |
| YOU_AND_SAFILO | ars-youandsafilo-staging | https://ars-youandsafilo-staging.web.app/?c=u0A5rKmSqeRcRFWIJu28 |https://ars-youandsafilo-staging.web.app/?c=u0A5rKmSqeRcRFWIJu28&m=wRrGiuCp2GLVN6VqXPO6 |
| SMITH | ars-smith-staging | https://ars-smith-staging.web.app/?c=x4oWXCiSHBTCGLQfPHTC |https://ars-smith-staging.web.app/?c=x4oWXCiSHBTCGLQfPHTC&m=o5cO3rgbfn1TtNryA3wT |

## Adding a New Brand

To add a new brand to the platform:

1. Add the brand configuration to `generate-config.js`
2. Add the brand metadata to `enhance-html-config.js`
3. Add build and deploy scripts to `package.json`
4. Add the brand's Firebase Hosting target to `firebase.json`
5. Add the brand to the `brands` array in the build scripts

## Common Workflows

### Complete Build and Deploy for All Brands

```bash
# Generate configurations and build all brands
npm run build:all

# Deploy all brands
npm run deploy
```

### Build and Deploy a Specific Brand

```bash
# Build a specific brand (e.g., SAFILO)
npm run build:safilo

# Deploy that brand
npm run deploy:safilo
```

### Local Development for a Specific Brand

```bash
# Generate configuration for a specific brand
npm run config:safilo

# Start the development server
npm start
```

### Testing a Production Build Locally

```bash
# Build a specific brand
npm run build:safilo

# Serve the built files locally
npm run serve:safilo
```

## Troubleshooting

### Build Issues

- **Issue**: Build fails with configuration errors
  - **Solution**: Ensure the brand configuration exists in `generate-config.js`

- **Issue**: HTML template doesn't contain brand-specific elements
  - **Solution**: Check the brand metadata in `enhance-html-config.js`

### Deployment Issues

- **Issue**: Deployment fails with "Target not found"
  - **Solution**: Ensure the target is defined in `firebase.json` and `.firebaserc`

- **Issue**: Build not found during deployment
  - **Solution**: Run the build for the specific brand before deploying

## License

This project is proprietary and confidential. Unauthorized copying or distribution is prohibited.