export interface ServiceItem {
  id: string
  price: number
  time: number
  nameVi: string
  nameEn: string
  category: 'logo' | 'starter' | 'enterprise' | 'addon' | 'alacarte'
  isQuantity?: boolean
}

export const servicesData: ServiceItem[] = [
  // Logo Package
  { id: 'logo-standard', price: 12000000, time: 7, nameVi: 'Gói Logo (Standard)', nameEn: 'Logo Package', category: 'logo' },
  
  // Starter Package
  { id: 'starter-pack', price: 30000000, time: 30, nameVi: 'Gói Cơ Bản (Starter)', nameEn: 'Basic Package', category: 'starter' },
  
  // Enterprise Core
  { id: 'enterprise-core', price: 70000000, time: 45, nameVi: 'Gói Doanh Nghiệp (Core ID)', nameEn: 'Enterprise (Core ID)', category: 'enterprise' },
  
  // Enterprise Add-ons
  { id: 'brand-application', price: 20000000, time: 10, nameVi: 'Ứng Dụng Thương Hiệu', nameEn: 'Brand Application', category: 'addon' },
  { id: 'brand-guideline', price: 15000000, time: 7, nameVi: 'Tài Liệu Guideline', nameEn: 'Brand Guideline', category: 'addon' },
  { id: 'website-uiux', price: 20000000, time: 15, nameVi: 'Website UI/UX', nameEn: 'Website UI/UX', category: 'addon' },
  { id: 'social-motion', price: 15000000, time: 10, nameVi: 'Social Motion Campaign', nameEn: 'Social Motion Campaign', category: 'addon' },
  { id: 'mascot-design', price: 20000000, time: 14, nameVi: 'Thiết Kế Mascot', nameEn: 'Mascot Design', category: 'addon' },
  
  // A La Carte
  { id: 'logo-intro', price: 3000000, time: 5, nameVi: 'Logo Intro (Basic)', nameEn: 'Logo Intro', category: 'alacarte' },
  { id: 'font-design', price: 30000000, time: 20, nameVi: 'Font Design', nameEn: 'Font Design', category: 'alacarte' },
  { id: 'illustration', price: 10000000, time: 7, nameVi: 'Illustration', nameEn: 'Illustration', category: 'alacarte' },
  { id: 'animation-video', price: 20000000, time: 14, nameVi: 'Animation Video', nameEn: 'Animation', category: 'alacarte' },
  { id: 'concept-photo', price: 12000000, time: 5, nameVi: 'Concept Photo', nameEn: 'Concept Photo', category: 'alacarte' },
  { id: 'photo-setup', price: 4000000, time: 0, nameVi: 'Setup', nameEn: 'Setup', category: 'alacarte' },
]

export const quantityItems = [
  { id: 'font-weight', price: 8000000, nameVi: 'Weight', nameEn: 'Weight' },
  { id: 'photo-qty', price: 300000, nameVi: 'Photo', nameEn: 'Photo' },
  { id: 'pkg-std', price: 12000000, nameVi: 'Pack Std', nameEn: 'Pack Std' },
  { id: 'pkg-sig', price: 15000000, nameVi: 'Pack Sig', nameEn: 'Pack Sig' },
  { id: 'pkg-sea', price: 30000000, nameVi: 'Pack Sea', nameEn: 'Pack Sea' },
]
