export interface HomeOffer {
  id: string
  businessId: string
  businessName: string
  title: string
  discount: string
  imageUrl: string
  location: string
}

export interface PlatformReview {
  id: string
  author: string
  city: string
  country?: string
  rating: number
  title: string
  text: string
  avatarUrl: string
}

export const HOME_OFFERS: HomeOffer[] = [
  {
    id: 'o1',
    businessId: '2',
    businessName: 'Gampaha Auto Spa',
    title: 'Premium wash + interior vacuum',
    discount: '20% off',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD5eJqJP7PGkevXijTOXH-xQa5jJtOvMTpeBk4dNsd6oYCDyfnux4yXsQDUu3vZdGcn3UaSdZ7JjkDVoST__w0IvrA15_e3YZomMVjHSnD3p6cZXcmdcFndu1sZreMY-lFP3pNUIPCdCh-41-R8XJlcpo7GgA2T2mRUGZ6qKg0yaEgUAGpDsam7vR9kGlqnvjSe3igLbdn8GNR0gBlTmeIBVzoTHWYxVeejnjrB_qqd9RBxmV3Z6iy1kslZyYYmXjcGrxLOnKWTWJzZ',
    location: 'Gampaha',
  },
  {
    id: 'o2',
    businessId: '5',
    businessName: 'Precision Detailing Hub',
    title: 'Express detail package',
    discount: '15% off',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ADBb0ugQkf5XV5HNie-SS73roIhjtjB3WFh2al049fD5BPEP4Pl0sOa8d-MpWxU41VdroTMi61piMBubsXZFOHP-UkezL1taXhQsrsOVBcA_IOpDfv4AUmJGFM8Qvr1HZmqlKTQQbXdrY1ARmHMzSgopM_W5Lvt7nPw9WYf9I8D-ByiPIyKKrkB1LfZtUKUQ0cS7FrHTku4YgSwlYrcms2CULPoroT0qonP8GaQtPq1B5kJwo_SE7ykm9xRteOLS',
    location: 'Battaramulla',
  },
  {
    id: 'o3',
    businessId: '4',
    businessName: 'WheelMasters International',
    title: 'Alignment + balance combo',
    discount: 'LKR 1,500 off',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB_tfjbsR9sjFSzvFp_Wxp9XXLiwCu8u4V_y3zT_KzqgYd1QjD34eLomSEtOrv4oihwtGTO2w39L9VCOlsMNGn5sXyYZb8Iwxno9xmRdev26eVxllgXQhWqFoWULg75iLzi18n_4qex981kS1TsDUy7Kbt6GTJPyAYrpYOb3XRTHJ1lIJlkIDuZNzdyxZR2b-hjFSRwlcxTF6igdCylTQLn-ITXfbtOzzi3tRa9TaIm2lDnIyuBYAydCN5-AUB0QOqjddqnWytNzmOt',
    location: 'Colombo 03',
  },
]

export const PLATFORM_REVIEWS: PlatformReview[] = [
  {
    id: 'pr1',
    author: 'Tharindu',
    city: 'Colombo',
    country: 'Sri Lanka',
    rating: 5,
    title: 'The best booking system',
    text: 'Great easy-to-use app — found a garage near me in seconds and got reminders before my service.',
    avatarUrl: 'https://i.pravatar.cc/80?u=tharindu',
  },
  {
    id: 'pr2',
    author: 'Sarah',
    city: 'Gampaha',
    country: 'Sri Lanka',
    rating: 5,
    title: 'So easy to use',
    text: 'Love comparing detailing packages and booking without phone calls. My car looks brand new.',
    avatarUrl: 'https://i.pravatar.cc/80?u=sarah',
  },
  {
    id: 'pr3',
    author: 'Mike',
    city: 'Negombo',
    country: 'Sri Lanka',
    rating: 5,
    title: 'Great for parts too',
    text: 'Spare parts listings saved me a trip — ordered brake pads and picked up the same day.',
    avatarUrl: 'https://i.pravatar.cc/80?u=mike',
  },
  {
    id: 'pr4',
    author: 'Anjali',
    city: 'Battaramulla',
    country: 'Sri Lanka',
    rating: 5,
    title: 'Fair prices upfront',
    text: 'Clean app with clear pricing. Rescheduled my appointment in two taps when plans changed.',
    avatarUrl: 'https://i.pravatar.cc/80?u=anjali',
  },
  {
    id: 'pr5',
    author: 'Jason',
    city: 'Colombo',
    country: 'Sri Lanka',
    rating: 5,
    title: 'My go-to for vehicle care',
    text: 'Huge selection of garages and parts shops across Sri Lanka. Highly recommend Mercoto.',
    avatarUrl: 'https://i.pravatar.cc/80?u=jason',
  },
]
