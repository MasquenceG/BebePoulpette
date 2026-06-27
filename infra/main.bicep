// ===========================================================================
// Infra BebePoulpette — Azure Static Web App
// Déployé par la pipeline « infra-deploy » (pipelines/infra-deploy.yml).
// PAS de conteneur : Static Web App = hébergement statique managé.
// ===========================================================================

@description('Nom du Static Web App (unique dans le resource group).')
param staticWebAppName string = 'swa-bebepoulpette'

@description('Région du Static Web App (la liste des régions SWA est limitée).')
@allowed([
  'westeurope'
  'northeurope'
  'eastus2'
  'westus2'
  'centralus'
  'eastasia'
])
param location string = 'westeurope'

@description('SKU du Static Web App.')
@allowed([
  'Free'
  'Standard'
])
param sku string = 'Free'

@description('Tags appliqués aux ressources.')
param tags object = {
  app: 'bebepoulpette'
  env: 'prod'
}

resource staticWebApp 'Microsoft.Web/staticSites@2024-04-01' = {
  name: staticWebAppName
  location: location
  tags: tags
  sku: {
    name: sku
    tier: sku
  }
  properties: {
    // Déploiement piloté par la pipeline (pas de provider Git lié côté Azure).
    allowConfigFileUpdates: true
    stagingEnvironmentPolicy: 'Enabled'
  }
}

@description('Hostname public par défaut du Static Web App.')
output defaultHostname string = staticWebApp.properties.defaultHostname

@description('Nom de la ressource (réutilisé par la pipeline de déploiement de code).')
output staticWebAppName string = staticWebApp.name
