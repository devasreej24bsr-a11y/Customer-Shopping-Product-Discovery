export type SavedAddress = {
  id: string
  house: string
  street: string
  city: string
  state: string
  pincode: string
  landmark: string
}

const addressesKey = 'baggrabs-saved-addresses'
const defaultAddressKey = 'baggrabs-default-address'

const isSavedAddress = (value: unknown): value is SavedAddress => {
  if (!value || typeof value !== 'object') return false
  const address = value as Record<string, unknown>
  return ['id', 'house', 'street', 'city', 'state', 'pincode', 'landmark']
    .every((field) => typeof address[field] === 'string')
}

export const getSavedAddresses = (): SavedAddress[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(addressesKey) ?? '[]')
    return Array.isArray(saved) ? saved.filter(isSavedAddress) : []
  } catch (error) {
    console.error('Could not read saved delivery addresses.', error)
    return []
  }
}

export const saveSavedAddresses = (addresses: SavedAddress[]) => {
  try {
    localStorage.setItem(addressesKey, JSON.stringify(addresses))
    return true
  } catch (error) {
    console.error('Could not save delivery addresses.', error)
    return false
  }
}

export const getDefaultAddressId = () => {
  try {
    return localStorage.getItem(defaultAddressKey) ?? ''
  } catch (error) {
    console.error('Could not read the default delivery address.', error)
    return ''
  }
}

export const saveDefaultAddressId = (id: string) => {
  try {
    if (id) localStorage.setItem(defaultAddressKey, id)
    else localStorage.removeItem(defaultAddressKey)
    return true
  } catch (error) {
    console.error('Could not save the default delivery address.', error)
    return false
  }
}
