using './main.bicep'

param staticWebAppName = 'swa-bebepoulpette'
param location = 'westeurope'
param sku = 'Free'
param tags = {
  app: 'bebepoulpette'
  env: 'prod'
  resourceGroup: 'rg-minisites'
}
