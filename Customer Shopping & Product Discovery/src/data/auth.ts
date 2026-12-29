export type MockCustomer = {
  name: string
  email: string
  mobile: string
}

const customerKey = 'baggrabs-customer-session'

export const getMockCustomer = (): MockCustomer | null => {
  try {
    const value = JSON.parse(localStorage.getItem(customerKey) ?? sessionStorage.getItem(customerKey) ?? 'null')
    return value && typeof value.name === 'string' ? value : null
  } catch {
    return null
  }
}

export const setMockCustomer = (customer: MockCustomer, remember = true) => {
  const selectedStorage = remember ? localStorage : sessionStorage
  const otherStorage = remember ? sessionStorage : localStorage
  otherStorage.removeItem(customerKey)
  selectedStorage.setItem(customerKey, JSON.stringify(customer))
}

export const updateMockCustomer = (customer: MockCustomer) => {
  const selectedStorage = localStorage.getItem(customerKey) !== null ? localStorage : sessionStorage
  selectedStorage.setItem(customerKey, JSON.stringify(customer))
}

export const clearMockCustomer = () => {
  localStorage.removeItem(customerKey)
  sessionStorage.removeItem(customerKey)
}

export const saveStylePreferences = (preferences: string[]) => {
  const mapped = preferences.map((item) => {
    if (item.includes('Saree')) return 'Sarees'
    if (item.includes('Salwar')) return item.includes('Material') ? 'Salwar Materials' : 'Salwars'
    if (item.includes('Fabric')) return 'Fabrics'
    return item
  })
  const collections = ['Sarees', 'Salwars', 'Salwar Materials', 'Fabrics']
  const normalized = [...new Set(mapped.filter((item) => collections.includes(item)))]
  localStorage.setItem('baggrabs-style-preferences', JSON.stringify(normalized))
}
