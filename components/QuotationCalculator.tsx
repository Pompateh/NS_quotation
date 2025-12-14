'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'
import logo from '@/logo-01.png'
import { translations, Language } from '@/lib/translations'
import { servicesData, quantityItems } from '@/lib/services-data'

interface SelectedItem {
  id: string
  name: string
  price: number
  quantity?: number
}

interface QuantityState {
  [key: string]: number
}

export default function QuotationCalculator() {
  const [lang, setLang] = useState<Language>('vi')
  const [selectedServices, setSelectedServices] = useState<Set<string>>(new Set())
  const [quantities, setQuantities] = useState<QuantityState>({})
  const [isSaving, setIsSaving] = useState(false)
  const [isMeetingOpen, setIsMeetingOpen] = useState(false)
  const [leadEmail, setLeadEmail] = useState('')
  const [leadContact, setLeadContact] = useState('')
  const [leadStatus, setLeadStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [leadError, setLeadError] = useState<string | null>(null)

  const t = translations[lang]

  const toggleLanguage = () => {
    setLang(lang === 'vi' ? 'en' : 'vi')
  }

  const toggleService = (id: string) => {
    const newSelected = new Set(selectedServices)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedServices(newSelected)
  }

  const adjustQuantity = (id: string, change: number) => {
    setQuantities(prev => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + change)
    }))
  }

  const { selectedItems, totalPrice, estimatedDays } = useMemo(() => {
    const items: SelectedItem[] = []
    let total = 0

    // Add selected checkbox services
    servicesData.forEach(service => {
      if (selectedServices.has(service.id)) {
        const name = lang === 'vi' ? service.nameVi : service.nameEn
        items.push({ id: service.id, name, price: service.price })
        total += service.price
      }
    })

    // Add quantity items
    quantityItems.forEach(item => {
      const qty = quantities[item.id] || 0
      if (qty > 0) {
        const name = lang === 'vi' ? item.nameVi : item.nameEn
        const subtotal = item.price * qty
        items.push({ id: item.id, name: `${name} (x${qty})`, price: subtotal, quantity: qty })
        total += subtotal
      }
    })

    // Calculate estimated days
    let days = '0'
    if (total > 50000000) {
      days = '> 30'
    } else if (total > 0) {
      days = '15-30'
    }

    return { selectedItems: items, totalPrice: total, estimatedDays: days }
  }, [selectedServices, quantities, lang])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN').format(price) + ' VNĐ'
  }

  const currentDate = new Date().toLocaleDateString('vi-VN')

  const copyQuote = async () => {
    const itemsText = selectedItems.map(item => `${item.name}: ${formatPrice(item.price)}`).join('\n')
    const quoteText = `*** NEWSTALGIA QUOTE RECEIPT ***
DATE: ${currentDate}
--------------------------
${itemsText}
--------------------------
TOTAL: ${formatPrice(totalPrice)}
(Ref: Website Calculation)`

    await navigator.clipboard.writeText(quoteText)
    alert(t.copied)
  }

  const saveQuote = async () => {
    if (selectedItems.length === 0) return

    setIsSaving(true)
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: selectedItems,
          totalPrice,
          estimatedDays,
          language: lang,
        }),
      })

      if (response.ok) {
        alert(t.saved)
      }
    } catch (error) {
      console.error('Error saving quote:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const submitMeetingLead = async () => {
    if (selectedItems.length === 0) return

    if (!leadEmail.trim() && !leadContact.trim()) {
      setLeadError(t.meeting_validation)
      return
    }

    setLeadStatus('submitting')
    setLeadError(null)
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: selectedItems,
          totalPrice,
          estimatedDays,
          email: leadEmail.trim() || undefined,
          phone: leadContact.trim() || undefined,
          message: 'Meeting request from website calculator',
          language: lang,
        }),
      })

      if (!response.ok) {
        throw new Error('Request failed')
      }

      setLeadStatus('success')
    } catch (error) {
      console.error('Error submitting meeting lead:', error)
      setLeadStatus('error')
      setLeadError(t.meeting_error)
    }
  }

  return (
    <>
      {/* Top Marquee */}
      <div className="bg-zine-black text-white py-2 border-b-brutal marquee-container">
        <div className="marquee-track">
          <div className="marquee-content font-mono text-xs uppercase font-bold whitespace-nowrap">
            <span className="mx-4">● NEWSTALGIA STUDIO</span>
            <span className="mx-4">● BRANDING & PACKAGING</span>
            <span className="mx-4">● EST. 2025</span>
            <span className="mx-4">● CONTACT FOR QUOTE</span>
            <span className="mx-4">● SAIGON BASED</span>
            <span className="mx-4">● BRAND WITH SOUL</span>
            <span className="mx-4">● NEWSTALGIA STUDIO</span>
            <span className="mx-4">● BRANDING & PACKAGING</span>
            <span className="mx-4">● EST. 2025</span>
            <span className="mx-4">● CONTACT FOR QUOTE</span>
            <span className="mx-4">● SAIGON BASED</span>
            <span className="mx-4">● BRAND WITH SOUL</span>
          </div>
          <div className="marquee-content font-mono text-xs uppercase font-bold whitespace-nowrap">
            <span className="mx-4">● NEWSTALGIA STUDIO</span>
            <span className="mx-4">● BRANDING & PACKAGING</span>
            <span className="mx-4">● EST. 2025</span>
            <span className="mx-4">● CONTACT FOR QUOTE</span>
            <span className="mx-4">● SAIGON BASED</span>
            <span className="mx-4">● BRAND WITH SOUL</span>
            <span className="mx-4">● NEWSTALGIA STUDIO</span>
            <span className="mx-4">● BRANDING & PACKAGING</span>
            <span className="mx-4">● EST. 2025</span>
            <span className="mx-4">● CONTACT FOR QUOTE</span>
            <span className="mx-4">● SAIGON BASED</span>
            <span className="mx-4">● BRAND WITH SOUL</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-zine-bg border-b-brutal">
        <div className="max-w-7xl mx-auto border-l-brutal border-r-brutal">
          <div className="flex flex-col md:flex-row">
            <div className="p-4 md:w-1/4 border-b-brutal md:border-b-0 md:border-r-brutal flex justify-between items-center bg-zine-orange">
              <a href="#" className="block">
                <Image src={logo} alt="Newstalgia" priority className="h-10 md:h-12 w-auto" />
              </a>
              <button className="md:hidden text-white"><i className="fas fa-bars text-2xl"></i></button>
            </div>

            <div className="hidden md:flex flex-1 justify-between items-center bg-zine-bg">
              <div className="flex h-full">
                <a href="#goi-co-ban" className="px-6 border-r-brutal h-full flex items-center hover:bg-zine-black hover:text-white transition font-bold text-xs uppercase tracking-wide font-mono">{t.nav_basic}</a>
                <a href="#goi-doanh-nghiep" className="px-6 border-r-brutal h-full flex items-center hover:bg-zine-black hover:text-white transition font-bold text-xs uppercase tracking-wide font-mono">{t.nav_enterprise}</a>
                <a href="#quy-trinh" className="px-6 border-r-brutal h-full flex items-center hover:bg-zine-black hover:text-white transition font-bold text-xs uppercase tracking-wide font-mono">{t.nav_process}</a>
              </div>

              <div className="flex items-center pr-6 space-x-4">
                <button onClick={toggleLanguage} className="font-mono text-xs font-bold border-b-2 border-zine-orange hover:bg-zine-orange hover:text-white px-1">
                  {lang.toUpperCase()}
                </button>
                <a href="https://zalo.me/0984078251" target="_blank" rel="noopener noreferrer" className="font-bold text-xs uppercase hover:text-zine-orange flex items-center font-mono">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span> {t.contact_zalo}
                </a>
                <a href="/login" className="btn-zine px-4 py-2 text-xs font-mono">
                  {lang === 'vi' ? 'ĐĂNG NHẬP' : 'LOGIN'}
                </a>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="bg-zine-bg border-b-brutal">
        <div className="max-w-7xl mx-auto border-l-brutal border-r-brutal grid grid-cols-1 md:grid-cols-2">
          <div className="p-8 md:p-12 border-b-brutal md:border-b-0 md:border-r-brutal flex flex-col justify-center">
            <h1 className="text-6xl md:text-8xl font-display leading-none mb-6">
              BRAND<br />
              <span className="text-zine-orange">WITH</span><br />
              SOUL.
            </h1>
            <p className="font-mono text-sm max-w-sm mb-8 text-gray-600 font-medium">
              // We craft timeless visual identities & packaging for modern brands. Based in Saigon.
            </p>
            <div className="flex gap-4">
              <a href="#goi-co-ban" className="btn-zine px-8 py-4 text-sm font-mono">{t.hero_btn_basic}</a>
              <a href="#goi-doanh-nghiep" className="btn-outline-zine px-8 py-4 text-sm font-mono">{t.hero_btn_advanced}</a>
            </div>
          </div>
          <div className="relative min-h-[400px] border-b-brutal md:border-b-0 overflow-hidden">
            <img 
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop" 
              alt="Dynamic Creative Team Working" 
              className="absolute inset-0 w-full h-full object-cover grayscale hover:grayscale-0 transition duration-500"
            />
            <div className="absolute inset-0 bg-zine-black bg-opacity-10 mix-blend-multiply"></div>
            <div className="absolute bottom-4 left-4 bg-zine-orange text-white px-2 py-1 font-mono text-xs font-bold z-10">
              FIG. 01 — DYNAMIC TEAMWORK (SOURCE: UNSPLASH)
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Calculator */}
      <section id="tinh-gia" className="bg-zine-bg">
        <div className="max-w-7xl mx-auto border-l-brutal border-r-brutal">
          <div className="bg-zine-black text-white p-4 flex justify-between items-center">
            <h2 className="text-xl font-display">{t.calc_title}</h2>
            <span className="font-mono text-xs text-zine-orange font-bold">/// SELECT ITEMS</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3">
            <div className="lg:col-span-2">
              {/* LOGO PACKAGE */}
              <div id="goi-logo" className="border-b-brutal p-6">
                <div className="flex justify-between items-end mb-4">
                  <div>
                    <span className="bg-gray-200 text-xs font-mono font-bold px-1">PKG-01</span>
                    <h3 className="text-2xl font-display mt-1">{t.pkg_logo_title}</h3>
                  </div>
                  <span className="font-display text-xl md:text-2xl text-zine-orange whitespace-nowrap">12.000.000 VNĐ</span>
                </div>

                <label className="checkbox-wrapper cursor-pointer block">
                  <input 
                    type="checkbox" 
                    className="sr-only" 
                    checked={selectedServices.has('logo-standard')}
                    onChange={() => toggleService('logo-standard')}
                  />
                  <div className="border-brutal p-5 bg-white hover:bg-gray-50 transition">
                    <p className="text-sm font-bold uppercase mb-2 font-mono">{t.pkg_logo_item}</p>
                    <ul className="list-disc list-inside font-mono text-xs text-gray-600 space-y-1 font-medium">
                      <li>{t.pkg_logo_detail1}</li>
                      <li>{t.pkg_logo_detail2}</li>
                    </ul>
                  </div>
                </label>
              </div>

              {/* STARTER PACKAGE */}
              <div id="goi-co-ban" className="border-b-brutal p-6 bg-white relative overflow-hidden">
                <div className="absolute -right-8 -top-8 bg-zine-orange w-24 h-24 rotate-45 z-0"></div>

                <div className="flex justify-between items-end mb-6 relative z-10">
                  <div>
                    <span className="bg-zine-orange text-white text-xs font-mono font-bold px-2 py-1 shadow-sm">PKG-02 / POPULAR</span>
                    <h3 className="text-3xl font-display mt-2">{t.pkg_starter_title}</h3>
                  </div>
                  <span className="font-display text-2xl md:text-4xl text-zine-orange whitespace-nowrap">30.000.000 VNĐ</span>
                </div>

                <label className="checkbox-wrapper cursor-pointer block relative z-10">
                  <input 
                    type="checkbox" 
                    className="sr-only"
                    checked={selectedServices.has('starter-pack')}
                    onChange={() => toggleService('starter-pack')}
                  />
                  <div className="border-brutal border-2 p-6 bg-zine-bg hover:border-zine-orange transition">
                    <p className="font-bold border-b-brutal pb-2 mb-3 uppercase text-sm font-mono">{t.pkg_starter_full}</p>
                    <div className="grid grid-cols-2 gap-4 font-mono text-xs font-medium">
                      <ul className="space-y-2">
                        <li className="flex items-center"><span className="w-2 h-2 rounded-full bg-zine-orange mr-2"></span> {t.starter_d1}</li>
                        <li className="flex items-center"><span className="w-2 h-2 rounded-full bg-zine-orange mr-2"></span> {t.starter_d2}</li>
                        <li className="flex items-center"><span className="w-2 h-2 rounded-full bg-zine-orange mr-2"></span> {t.starter_d3}</li>
                      </ul>
                      <ul className="space-y-2">
                        <li className="flex items-center"><span className="w-2 h-2 rounded-full bg-zine-orange mr-2"></span> {t.starter_d4}</li>
                        <li className="flex items-center"><span className="w-2 h-2 rounded-full bg-zine-orange mr-2"></span> {t.starter_d5}</li>
                        <li className="flex items-center"><span className="w-2 h-2 rounded-full bg-zine-orange mr-2"></span> {t.starter_d6}</li>
                      </ul>
                    </div>
                  </div>
                </label>
              </div>

              {/* ENTERPRISE PACKAGE */}
              <div id="goi-doanh-nghiep" className="border-b-brutal bg-zine-black text-white p-6 relative">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 relative z-10 border-b border-gray-700 pb-4">
                  <div>
                    <span className="bg-white text-zine-black text-xs font-mono font-bold px-2 py-1 shadow-sm">PKG-03 / PREMIUM</span>
                    <h3 className="text-3xl font-display mt-2">{t.pkg_ent_title}</h3>
                    <p className="text-xs text-gray-400 mt-1 font-mono max-w-md">{t.pkg_ent_desc}</p>
                  </div>
                  <div className="text-right mt-4 md:mt-0">
                    <span className="text-xs font-mono text-gray-400 block mb-1">BASE PRICE</span>
                    <span className="font-display text-3xl md:text-5xl text-white whitespace-nowrap">70.000.000 VNĐ</span>
                  </div>
                </div>

                {/* Core Identity */}
                <div className="mb-6">
                  <label className="checkbox-wrapper enterprise cursor-pointer block">
                    <input 
                      type="checkbox" 
                      className="sr-only"
                      checked={selectedServices.has('enterprise-core')}
                      onChange={() => toggleService('enterprise-core')}
                    />
                    <div className="border border-gray-600 p-5 bg-gray-900 hover:border-white transition">
                      <div className="flex justify-between items-center mb-2">
                        <p className="font-bold uppercase text-sm font-mono text-white">{t.ent_item1_title}</p>
                        <span className="text-xs font-mono text-gray-400">{t.included_70m}</span>
                      </div>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 font-mono text-xs font-medium text-gray-300">
                        <li className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-white mr-2"></span>Logo Chính & Phụ (2 Concept)</li>
                        <li className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-white mr-2"></span>Bộ Màu & Typography</li>
                        <li className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-white mr-2"></span>Visual Key & Họa Tiết</li>
                        <li className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-white mr-2"></span>Mockup Tổng Thể</li>
                        <li className="flex items-center text-zine-orange"><span className="w-1.5 h-1.5 rounded-full bg-zine-orange mr-2"></span>{t.item_logo_motion_core}</li>
                      </ul>
                    </div>
                  </label>
                </div>

                {/* Add-ons */}
                <h4 className="font-display text-sm text-gray-500 mb-3 uppercase">{t.ent_addons_title}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Brand Application */}
                  <label className="checkbox-wrapper enterprise cursor-pointer block">
                    <input 
                      type="checkbox" 
                      className="sr-only"
                      checked={selectedServices.has('brand-application')}
                      onChange={() => toggleService('brand-application')}
                    />
                    <div className="border border-gray-700 p-3 hover:bg-gray-800 transition h-full flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-xs uppercase">2. Ứng Dụng (App)</span>
                          <span className="font-mono text-xs font-bold text-white">+ 20.000.000</span>
                        </div>
                        <p className="text-[10px] text-gray-400 mb-2">Văn phòng, Bao bì, Social, Bảng hiệu...</p>
                      </div>
                    </div>
                  </label>

                  {/* Guideline */}
                  <label className="checkbox-wrapper enterprise cursor-pointer block">
                    <input 
                      type="checkbox" 
                      className="sr-only"
                      checked={selectedServices.has('brand-guideline')}
                      onChange={() => toggleService('brand-guideline')}
                    />
                    <div className="border border-gray-700 p-3 hover:bg-gray-800 transition h-full flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-xs uppercase">3. Guideline</span>
                          <span className="font-mono text-xs font-bold text-white">+ 15.000.000</span>
                        </div>
                        <p className="text-[10px] text-gray-400 mb-2">Quy chuẩn Logo, Màu sắc, Font, Bố cục...</p>
                      </div>
                    </div>
                  </label>

                  {/* Website */}
                  <label className="checkbox-wrapper enterprise cursor-pointer block">
                    <input 
                      type="checkbox" 
                      className="sr-only"
                      checked={selectedServices.has('website-uiux')}
                      onChange={() => toggleService('website-uiux')}
                    />
                    <div className="border border-gray-700 p-3 hover:bg-gray-800 transition h-full flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-xs uppercase">4. Website</span>
                          <span className="font-mono text-xs font-bold text-white">+ 20.000.000</span>
                        </div>
                        <p className="text-[10px] text-gray-400 mb-2">Thiết kế UI/UX độc quyền.</p>
                      </div>
                    </div>
                  </label>

                  {/* Motion */}
                  <label className="checkbox-wrapper enterprise cursor-pointer block">
                    <input 
                      type="checkbox" 
                      className="sr-only"
                      checked={selectedServices.has('social-motion')}
                      onChange={() => toggleService('social-motion')}
                    />
                    <div className="border border-gray-700 p-3 hover:bg-gray-800 transition h-full flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-xs uppercase">5. Motion (Social)</span>
                          <span className="font-mono text-xs font-bold text-white">+ 15.000.000</span>
                        </div>
                        <p className="text-[10px] text-gray-400 mb-2">3-5 Video Social (Reels/TikTok).</p>
                      </div>
                    </div>
                  </label>

                  {/* Mascot */}
                  <label className="checkbox-wrapper enterprise cursor-pointer block md:col-span-2">
                    <input 
                      type="checkbox" 
                      className="sr-only"
                      checked={selectedServices.has('mascot-design')}
                      onChange={() => toggleService('mascot-design')}
                    />
                    <div className="border border-gray-700 p-3 hover:bg-gray-800 transition flex justify-between items-center">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs uppercase">6. Mascot</span>
                          <p className="text-[10px] text-gray-400">2D Mascot (3 views, 9 poses).</p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-white">+ 20.000.000</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* A LA CARTE HEADER */}
              <div className="bg-gray-200 border-b-brutal p-2 text-center">
                <span className="font-mono text-xs font-bold uppercase">{t.divider_or}</span>
              </div>

              {/* A LA CARTE OPTIONS */}
              <div className="grid grid-cols-1 md:grid-cols-2">
                {/* Branding Single */}
                <div className="border-b-brutal md:border-r-brutal p-6">
                  <h4 className="font-display text-lg mb-4 text-zine-orange">1. Branding (Single)</h4>
                  <div className="space-y-3">
                    <label className="checkbox-wrapper cursor-pointer block">
                      <input 
                        type="checkbox" 
                        className="sr-only"
                        checked={selectedServices.has('logo-intro')}
                        onChange={() => toggleService('logo-intro')}
                      />
                      <div className="border-brutal p-3 bg-white hover:bg-gray-50 flex justify-between items-center">
                        <span className="text-xs font-bold uppercase">Logo Intro</span>
                        <span className="font-mono text-[10px] font-bold">3.000.000+ VNĐ</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Type */}
                <div className="p-6 border-b-brutal">
                  <h4 className="font-display text-lg mb-4 text-zine-orange">2. Type</h4>
                  <label className="checkbox-wrapper cursor-pointer block mb-3">
                    <input 
                      type="checkbox" 
                      className="sr-only"
                      checked={selectedServices.has('font-design')}
                      onChange={() => toggleService('font-design')}
                    />
                    <div className="border-brutal p-3 bg-white hover:bg-gray-50 flex justify-between items-center">
                      <span className="text-xs font-bold uppercase">{t.item_font_base}</span>
                      <span className="font-mono text-[10px] font-bold">30.000.000 VNĐ</span>
                    </div>
                  </label>
                  <div className="flex items-center justify-between border-brutal p-2 bg-gray-100">
                    <span className="text-[10px] font-bold uppercase ml-1">{t.item_font_weight}</span>
                    <div className="flex items-center">
                      <button onClick={() => adjustQuantity('font-weight', -1)} className="w-6 h-6 bg-white border-brutal hover:bg-black hover:text-white font-mono text-xs font-bold">-</button>
                      <input type="number" value={quantities['font-weight'] || 0} readOnly className="w-8 text-center bg-transparent font-mono text-xs font-bold" />
                      <button onClick={() => adjustQuantity('font-weight', 1)} className="w-6 h-6 bg-white border-brutal hover:bg-black hover:text-white font-mono text-xs font-bold">+</button>
                    </div>
                  </div>
                </div>

                {/* Visual */}
                <div className="border-b-brutal md:border-b-0 md:border-r-brutal p-6">
                  <h4 className="font-display text-lg mb-4 text-zine-orange">3. Visual</h4>
                  <div className="space-y-3">
                    <label className="checkbox-wrapper cursor-pointer block">
                      <input 
                        type="checkbox" 
                        className="sr-only"
                        checked={selectedServices.has('illustration')}
                        onChange={() => toggleService('illustration')}
                      />
                      <div className="border-brutal p-3 bg-white hover:bg-gray-50 flex justify-between items-center">
                        <span className="text-xs font-bold uppercase">{t.item_illus}</span>
                        <span className="font-mono text-[10px] font-bold">10.000.000+ VNĐ</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Animation */}
                <div className="p-6">
                  <h4 className="font-display text-lg mb-4 text-zine-orange">4. Animation</h4>
                  <div className="space-y-3">
                    <label className="checkbox-wrapper cursor-pointer block">
                      <input 
                        type="checkbox" 
                        className="sr-only"
                        checked={selectedServices.has('animation-video')}
                        onChange={() => toggleService('animation-video')}
                      />
                      <div className="border-brutal p-3 bg-white hover:bg-gray-50 flex justify-between items-center">
                        <span className="text-xs font-bold uppercase">Video Campaign</span>
                        <span className="font-mono text-[10px] font-bold">20.000.000+ VNĐ</span>
                      </div>
                    </label>
                  </div>
                </div>
              </div>

              {/* Photo & Pack */}
              <div className="border-t-brutal grid grid-cols-1 md:grid-cols-2">
                {/* Photo */}
                <div className="p-6 border-b-brutal md:border-b-0 md:border-r-brutal">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-display text-lg text-zine-orange">5. Photo</h4>
                    <i className="fas fa-camera"></i>
                  </div>
                  <label className="checkbox-wrapper cursor-pointer block mb-3">
                    <input 
                      type="checkbox" 
                      className="sr-only"
                      checked={selectedServices.has('concept-photo')}
                      onChange={() => toggleService('concept-photo')}
                    />
                    <div className="border-brutal p-3 bg-white hover:bg-gray-50 flex justify-between items-center">
                      <span className="text-xs font-bold uppercase">{t.item_concept_photo}</span>
                      <span className="font-mono text-[10px] font-bold">12.000.000+ VNĐ</span>
                    </div>
                  </label>
                  <div className="border-brutal p-3 bg-gray-50">
                    <div className="flex justify-between mb-2 border-b border-black pb-1">
                      <span className="text-xs font-bold uppercase">E-com</span>
                      <label className="flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="w-3 h-3 text-black rounded-none border-black focus:ring-0"
                          checked={selectedServices.has('photo-setup')}
                          onChange={() => toggleService('photo-setup')}
                        />
                        <span className="ml-1 text-[10px] font-mono font-bold">{t.item_setup_fee}</span>
                      </label>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-mono font-bold">{t.photo_qty_label}</span>
                      <div className="flex items-center border-brutal bg-white">
                        <button onClick={() => adjustQuantity('photo-qty', -1)} className="w-5 h-5 hover:bg-black hover:text-white font-mono text-xs font-bold">-</button>
                        <input type="number" value={quantities['photo-qty'] || 0} readOnly className="w-8 text-center font-mono text-xs font-bold" />
                        <button onClick={() => adjustQuantity('photo-qty', 1)} className="w-5 h-5 hover:bg-black hover:text-white font-mono text-xs font-bold">+</button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pack */}
                <div className="p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-display text-lg text-zine-orange">6. Pack</h4>
                    <i className="fas fa-box"></i>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center border-b border-gray-300 pb-1">
                      <span className="text-xs font-bold uppercase">{t.item_pack_std}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-gray-500 font-bold">12.000.000 VNĐ</span>
                        <div className="flex items-center border-brutal bg-white">
                          <button onClick={() => adjustQuantity('pkg-std', -1)} className="w-5 h-5 hover:bg-black hover:text-white font-mono text-xs font-bold">-</button>
                          <input type="number" value={quantities['pkg-std'] || 0} readOnly className="w-8 text-center font-mono text-xs font-bold" />
                          <button onClick={() => adjustQuantity('pkg-std', 1)} className="w-5 h-5 hover:bg-black hover:text-white font-mono text-xs font-bold">+</button>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-between items-center border-b border-gray-300 pb-1">
                      <span className="text-xs font-bold uppercase">{t.item_pack_sig}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-gray-500 font-bold">15.000.000 VNĐ</span>
                        <div className="flex items-center border-brutal bg-white">
                          <button onClick={() => adjustQuantity('pkg-sig', -1)} className="w-5 h-5 hover:bg-black hover:text-white font-mono text-xs font-bold">-</button>
                          <input type="number" value={quantities['pkg-sig'] || 0} readOnly className="w-8 text-center font-mono text-xs font-bold" />
                          <button onClick={() => adjustQuantity('pkg-sig', 1)} className="w-5 h-5 hover:bg-black hover:text-white font-mono text-xs font-bold">+</button>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold uppercase">{t.item_pack_sea}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-gray-500 font-bold">30.000.000 VNĐ</span>
                        <div className="flex items-center border-brutal bg-white">
                          <button onClick={() => adjustQuantity('pkg-sea', -1)} className="w-5 h-5 hover:bg-black hover:text-white font-mono text-xs font-bold">-</button>
                          <input type="number" value={quantities['pkg-sea'] || 0} readOnly className="w-8 text-center font-mono text-xs font-bold" />
                          <button onClick={() => adjustQuantity('pkg-sea', 1)} className="w-5 h-5 hover:bg-black hover:text-white font-mono text-xs font-bold">+</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Receipt Summary */}
            <div className="lg:col-span-1 lg:border-l-brutal bg-white relative">
              <div className="sticky top-20 p-6">
                <div className="border-brutal p-4 shadow-[4px_4px_0px_0px_#121212]">
                  <h3 className="text-2xl font-display mb-4 border-b-brutal pb-2 text-center">{t.estimate_title}</h3>

                  <div className="mb-4 font-mono text-xs space-y-1 font-bold">
                    <div className="flex justify-between"><span>DATE:</span> <span>{currentDate}</span></div>
                    <div className="flex justify-between"><span>TIME:</span> <span>{estimatedDays} {t.days}</span></div>
                  </div>

                  <div className="min-h-[100px] text-xs font-mono space-y-2 mb-4 border-b-brutal border-dashed pb-4 font-medium">
                    {selectedItems.length === 0 ? (
                      <p className="text-center text-gray-400 italic">{t.empty_cart}</p>
                    ) : (
                      selectedItems.map((item, index) => (
                        <div key={index} className="flex justify-between border-b border-gray-300 border-dashed pb-1 mb-1">
                          <span>{item.name}</span>
                          <span>{formatPrice(item.price)}</span>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="flex justify-between items-center font-display text-xl mb-1">
                    <span>{t.label_total_price}</span>
                    <span className="text-zine-orange">{formatPrice(totalPrice)}</span>
                  </div>
                  <p className="text-[10px] font-mono text-right text-gray-500 mb-6 font-bold">{t.note_vat}</p>

                  <div className="space-y-2">
                    {!isMeetingOpen ? (
                      <button
                        onClick={() => {
                          setIsMeetingOpen(true)
                          setLeadStatus('idle')
                          setLeadError(null)
                        }}
                        disabled={selectedItems.length === 0}
                        className="w-full btn-zine py-3 text-lg font-bold disabled:opacity-50"
                      >
                        {t.meeting_cta}
                      </button>
                    ) : (
                      <div className="border-brutal p-4 bg-zine-bg">
                        <p className="font-mono text-[10px] font-bold mb-3">{t.meeting_intro}</p>

                        <div className="space-y-2">
                          <div>
                            <label className="block font-mono text-[10px] font-bold mb-1">{t.meeting_email_label}</label>
                            <input
                              value={leadEmail}
                              onChange={e => setLeadEmail(e.target.value)}
                              type="email"
                              placeholder="name@email.com"
                              className="w-full border-brutal px-3 py-2 bg-white font-mono text-xs"
                              disabled={leadStatus === 'submitting' || leadStatus === 'success'}
                            />
                          </div>

                          <div>
                            <label className="block font-mono text-[10px] font-bold mb-1">{t.meeting_contact_label}</label>
                            <input
                              value={leadContact}
                              onChange={e => setLeadContact(e.target.value)}
                              type="text"
                              placeholder="+84... / zalo id"
                              className="w-full border-brutal px-3 py-2 bg-white font-mono text-xs"
                              disabled={leadStatus === 'submitting' || leadStatus === 'success'}
                            />
                          </div>

                          {leadError ? (
                            <p className="font-mono text-[10px] font-bold text-red-600">{leadError}</p>
                          ) : null}

                          {leadStatus === 'success' ? (
                            <p className="font-mono text-[10px] font-bold text-green-700">{t.meeting_success}</p>
                          ) : null}

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => {
                                setIsMeetingOpen(false)
                                setLeadStatus('idle')
                                setLeadError(null)
                              }}
                              className="btn-outline-zine py-2 text-xs font-bold"
                              disabled={leadStatus === 'submitting'}
                            >
                              {lang === 'vi' ? 'ĐÓNG' : 'CLOSE'}
                            </button>
                            <button
                              onClick={submitMeetingLead}
                              disabled={leadStatus === 'submitting' || leadStatus === 'success' || selectedItems.length === 0}
                              className="btn-zine py-2 text-xs font-bold disabled:opacity-50"
                            >
                              {leadStatus === 'submitting' ? t.meeting_submitting : t.meeting_submit}
                            </button>
                          </div>

                          <button
                            onClick={copyQuote}
                            className="w-full btn-outline-zine py-2 text-xs font-bold"
                          >
                            {t.btn_copy}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section id="quy-trinh" className="py-12 bg-zine-bg border-b-brutal">
        <div className="max-w-7xl mx-auto border-l-brutal border-r-brutal">
          <div className="p-6 border-b-brutal">
            <h2 className="text-4xl font-display">{t.process_title}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4">
            <div className="p-6 border-b-brutal md:border-b-0 md:border-r-brutal bg-white hover:bg-zine-orange hover:text-white transition group">
              <span className="font-mono text-xs border border-black px-1 group-hover:border-white group-hover:text-white font-bold">01</span>
              <h3 className="text-xl font-display mt-4 mb-2">{t.p1_title}</h3>
              <p className="text-xs font-mono opacity-80 font-medium">{t.p1_time}</p>
              <p className="text-sm mt-2">{t.p1_desc}</p>
            </div>
            <div className="p-6 border-b-brutal md:border-b-0 md:border-r-brutal bg-white hover:bg-zine-orange hover:text-white transition group">
              <span className="font-mono text-xs border border-black px-1 group-hover:border-white group-hover:text-white font-bold">02</span>
              <h3 className="text-xl font-display mt-4 mb-2">{t.p2_title}</h3>
              <p className="text-xs font-mono opacity-80 font-medium">{t.p2_time}</p>
              <p className="text-sm mt-2">{t.p2_desc}</p>
            </div>
            <div className="p-6 border-b-brutal md:border-b-0 md:border-r-brutal bg-white hover:bg-zine-orange hover:text-white transition group">
              <span className="font-mono text-xs border border-black px-1 group-hover:border-white group-hover:text-white font-bold">03</span>
              <h3 className="text-xl font-display mt-4 mb-2">{t.p3_title}</h3>
              <p className="text-xs font-mono opacity-80 font-medium">{t.p3_time}</p>
              <p className="text-sm mt-2">{t.p3_desc}</p>
            </div>
            <div className="p-6 bg-white hover:bg-zine-orange hover:text-white transition group">
              <span className="font-mono text-xs border border-black px-1 group-hover:border-white group-hover:text-white font-bold">04</span>
              <h3 className="text-xl font-display mt-4 mb-2">{t.p5_title}</h3>
              <p className="text-xs font-mono opacity-80 font-medium">{t.p5_time}</p>
              <p className="text-sm mt-2">{t.p5_desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Payment Terms */}
      <section id="thanh-toan" className="py-12 bg-zine-black text-white">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <h2 className="text-3xl font-display mb-8 text-zine-orange">{t.payment_title}</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-white p-6 relative">
              <div className="text-4xl font-display text-zine-orange mb-2">50%</div>
              <h3 className="font-bold uppercase text-sm mb-2">{t.pay1_title}</h3>
              <p className="text-xs text-gray-400 font-mono font-medium">{t.pay1_desc}</p>
            </div>
            <div className="border border-white p-6 relative">
              <div className="text-4xl font-display text-white mb-2">30%</div>
              <h3 className="font-bold uppercase text-sm mb-2">{t.pay2_title}</h3>
              <p className="text-xs text-gray-400 font-mono font-medium">{t.pay2_desc}</p>
            </div>
            <div className="border border-white p-6 relative">
              <div className="text-4xl font-display text-white mb-2">20%</div>
              <h3 className="font-bold uppercase text-sm mb-2">{t.pay3_title}</h3>
              <p className="text-xs text-gray-400 font-mono font-medium">{t.pay3_desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-zine-bg py-8 border-t-brutal">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center">
          <div className="text-center md:text-left mb-4 md:mb-0">
            <span className="font-display text-xl font-bold">NEWSTALGIA STUDIO.</span>
            <p className="text-[10px] font-mono mt-1 font-bold">© 2025. ALL RIGHTS RESERVED.</p>
          </div>
          <div className="flex space-x-6">
            <a href="#" className="font-bold text-xs uppercase hover:underline">Instagram</a>
            <a href="#" className="font-bold text-xs uppercase hover:underline">Facebook</a>
            <a href="mailto:wearenewstalgia@gmail.com" className="font-bold text-xs uppercase hover:underline">Email</a>
          </div>
        </div>
      </footer>
    </>
  )
}
