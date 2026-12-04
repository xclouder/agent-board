import { brandProductCopy } from '../app-lifecycle/identity/product-brand'
import { isCatalogObject } from './i18n-catalog-object'

export function brandProductCatalog(catalog: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(catalog).map(([key, value]) => [
      key,
      typeof value === 'string'
        ? brandProductCopy(value)
        : isCatalogObject(value)
          ? brandProductCatalog(value)
          : value
    ])
  )
}
