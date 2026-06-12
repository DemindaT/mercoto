export interface SparePartShop {
  id: string
  name: string
  location: string
  rating: number
  reviewCount: number
  imageUrl: string
  description: string
  verified: boolean
}

export interface SparePartListing {
  id: string
  shopId: string
  shopName: string
  name: string
  category: string
  price: number
  condition: 'New' | 'Used' | 'Refurbished'
  imageUrl: string
  inStock: boolean
  fits?: string
}

export const SPARE_PART_SHOPS: SparePartShop[] = [
  {
    id: 'shop-1',
    name: 'AutoParts Lanka',
    location: 'Colombo 10',
    rating: 4.8,
    reviewCount: 412,
    imageUrl:
      'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=800&q=80',
    description: 'OEM and aftermarket parts for all major brands. Same-day pickup in Colombo.',
    verified: true,
  },
  {
    id: 'shop-2',
    name: 'Ceylon Motor Spares',
    location: 'Gampaha',
    rating: 4.6,
    reviewCount: 198,
    imageUrl:
      'https://images.unsplash.com/photo-1625047509248-ec889cbff25f?w=800&q=80',
    description: 'Wholesale and retail spare parts, oils, filters, and brake components.',
    verified: true,
  },
  {
    id: 'shop-3',
    name: 'ProTune Parts Hub',
    location: 'Negombo',
    rating: 4.9,
    reviewCount: 156,
    imageUrl:
      'https://images.unsplash.com/photo-1619642751034-765dfdf9c0e7?w=800&q=80',
    description: 'Performance parts, exhaust systems, and tuning accessories.',
    verified: false,
  },
  {
    id: 'shop-4',
    name: 'Wheel & Tyre Warehouse',
    location: 'Colombo 03',
    rating: 4.7,
    reviewCount: 523,
    imageUrl:
      'https://images.unsplash.com/photo-1597868169336-789a0b0acb44?w=800&q=80',
    description: 'Tyres, alloys, lug nuts, and alignment kits at warehouse prices.',
    verified: true,
  },
]

export const SPARE_PART_LISTINGS: SparePartListing[] = [
  {
    id: 'p1',
    shopId: 'shop-1',
    shopName: 'AutoParts Lanka',
    name: 'Bosch Oil Filter (Universal)',
    category: 'Filters',
    price: 1850,
    condition: 'New',
    imageUrl: 'https://images.unsplash.com/photo-1625047509248-ec889cbff25f?w=400&q=80',
    inStock: true,
    fits: 'Toyota Prius, Corolla',
  },
  {
    id: 'p2',
    shopId: 'shop-1',
    shopName: 'AutoParts Lanka',
    name: 'Front Brake Pad Set',
    category: 'Brakes',
    price: 12500,
    condition: 'New',
    imageUrl: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400&q=80',
    inStock: true,
    fits: 'Toyota Prius',
  },
  {
    id: 'p3',
    shopId: 'shop-2',
    shopName: 'Ceylon Motor Spares',
    name: 'NGK Spark Plug (4-pack)',
    category: 'Engine',
    price: 4200,
    condition: 'New',
    imageUrl: 'https://images.unsplash.com/photo-1619642751034-765dfdf9c0e7?w=400&q=80',
    inStock: true,
  },
  {
    id: 'p4',
    shopId: 'shop-3',
    shopName: 'ProTune Parts Hub',
    name: 'Cold Air Intake Kit',
    category: 'Performance',
    price: 45000,
    condition: 'New',
    imageUrl: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400&q=80',
    inStock: true,
  },
  {
    id: 'p5',
    shopId: 'shop-4',
    shopName: 'Wheel & Tyre Warehouse',
    name: '205/55 R16 Tyre (Single)',
    category: 'Tyres',
    price: 18500,
    condition: 'New',
    imageUrl: 'https://images.unsplash.com/photo-1597868169336-789a0b0acb44?w=400&q=80',
    inStock: true,
  },
  {
    id: 'p6',
    shopId: 'shop-4',
    shopName: 'Wheel & Tyre Warehouse',
    name: 'Alloy Wheel 17" (Set of 4)',
    category: 'Wheels',
    price: 185000,
    condition: 'New',
    imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80',
    inStock: false,
  },
  {
    id: 'p7',
    shopId: 'shop-2',
    shopName: 'Ceylon Motor Spares',
    name: 'LED Headlight Bulb H7',
    category: 'Lighting',
    price: 6500,
    condition: 'New',
    imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400&q=80',
    inStock: true,
  },
  {
    id: 'p8',
    shopId: 'shop-1',
    shopName: 'AutoParts Lanka',
    name: 'Wiper Blade Pair',
    category: 'Accessories',
    price: 3200,
    condition: 'New',
    imageUrl: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400&q=80',
    inStock: true,
  },
]

export function getShopById(id: string) {
  return SPARE_PART_SHOPS.find((s) => s.id === id)
}

export function getPartsByShop(shopId: string) {
  return SPARE_PART_LISTINGS.filter((p) => p.shopId === shopId)
}

export function getPartById(id: string) {
  return SPARE_PART_LISTINGS.find((p) => p.id === id)
}

export function formatPartPrice(lkr: number) {
  return `LKR ${lkr.toLocaleString('en-LK')}`
}
