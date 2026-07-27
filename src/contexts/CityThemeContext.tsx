import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { FestivalItem, BannerCopyData } from '../types';
import { detectUserLocation } from '../utils/geolocation';
import { searchIndianCities } from '../data/indianCities';
import { storage } from '../utils/storage';

interface CityThemeContextType {
  city: string;
  state: string;
  festivals: FestivalItem[];
  bannerData: BannerCopyData | null;
  editorialError: string | null;
  userDeviceDate: string;
  isResolvingCity: boolean;
  isFetchingEditorial: boolean;
  isManualOverride: boolean;
  cityResolvedInfo: { cached?: boolean; fallbackUsed?: boolean } | null;
  setCityInput: (cityName: string) => Promise<void>;
  refreshEditorial: (cityName?: string, stateName?: string) => Promise<void>;
  autoDetectLocationNow: () => Promise<void>;
  resetToAutoDetect: () => Promise<void>;
}

const CityThemeContext = createContext<CityThemeContextType | undefined>(undefined);

// State-specific color palettes for dynamic theme accenting across all 28 States & UTs
export const STATE_ACCENTS: Record<string, { primary: string; secondary: string; bg: string }> = {
  // NORTH INDIA
  'Punjab': { primary: '#D97706', secondary: '#B45309', bg: '#FEF3C7' }, // Mustard Phulkari Gold
  'Haryana': { primary: '#059669', secondary: '#047857', bg: '#ECFDF5' }, // Vibrant Agricultural Green
  'Himachal Pradesh': { primary: '#0284C7', secondary: '#0369A1', bg: '#F0F9FF' }, // Himalayan Alpine Blue
  'Jammu & Kashmir': { primary: '#9333EA', secondary: '#7E22CE', bg: '#FAF5FF' }, // Kashmiri Saffron Purple
  'Jammu and Kashmir': { primary: '#9333EA', secondary: '#7E22CE', bg: '#FAF5FF' },
  'Uttarakhand': { primary: '#16A34A', secondary: '#15803D', bg: '#F0FDF4' }, // Devbhoomi Pine Green
  'Delhi': { primary: '#2563EB', secondary: '#1E40AF', bg: '#EFF6FF' }, // Urban Capital Navy
  'Chandigarh': { primary: '#0284C7', secondary: '#0369A1', bg: '#F0F9FF' },

  // WEST INDIA
  'Rajasthan': { primary: '#EA580C', secondary: '#C2410C', bg: '#FFEDD5' }, // Bandhani Terracotta & Rust
  'Gujarat': { primary: '#059669', secondary: '#047857', bg: '#ECFDF5' }, // Navratri Garba Emerald
  'Maharashtra': { primary: '#DC2626', secondary: '#991B1B', bg: '#FEF2F2' }, // Paithani Royal Maroon
  'Goa': { primary: '#0D9488', secondary: '#0F766E', bg: '#F0FDFA' }, // Coastal Turquoise

  // EAST & CENTRAL INDIA
  'Bihar': { primary: '#D97706', secondary: '#B45309', bg: '#FFFBEB' }, // Tussar Silk Saffron
  'Jharkhand': { primary: '#16A34A', secondary: '#15803D', bg: '#F0FDF4' }, // Forest & Tribal Green
  'West Bengal': { primary: '#E11D48', secondary: '#BE123C', bg: '#FFF1F2' }, // Crimson Garad Red
  'Odisha': { primary: '#C026D3', secondary: '#A21CAF', bg: '#FDF4FF' }, // Sambalpuri Ikat Fuchsia
  'Madhya Pradesh': { primary: '#CA8A04', secondary: '#A16207', bg: '#FEFCE8' }, // Chanderi Warm Gold
  'Chhattisgarh': { primary: '#B45309', secondary: '#92400E', bg: '#FFFBEB' }, // Kosa Earthy Amber

  // SOUTH INDIA
  'Tamil Nadu': { primary: '#7C3AED', secondary: '#6D28D9', bg: '#F5F3FF' }, // Kanchipuram Temple Purple & Gold
  'Karnataka': { primary: '#2563EB', secondary: '#1D4ED8', bg: '#EFF6FF' }, // Mysore Silk Sapphire Blue
  'Kerala': { primary: '#65A30D', secondary: '#4D7C0F', bg: '#F7FEE7' }, // Kasavu Gold & Off-white
  'Telangana': { primary: '#9333EA', secondary: '#7E22CE', bg: '#FAF5FF' }, // Pochampally Ikat Royal Violet
  'Andhra Pradesh': { primary: '#E11D48', secondary: '#BE123C', bg: '#FFF1F2' }, // Dharmavaram Ruby Silk

  // NORTH-EAST INDIA
  'Assam': { primary: '#0D9488', secondary: '#0F766E', bg: '#F0FDFA' }, // Golden Muga Teal
  'Arunachal Pradesh': { primary: '#DC2626', secondary: '#991B1B', bg: '#FEF2F2' }, // Tribal Weaver Red
  'Manipur': { primary: '#DB2777', secondary: '#BE185D', bg: '#FDF2F8' }, // Phanek Orchid Pink
  'Meghalaya': { primary: '#0284C7', secondary: '#0369A1', bg: '#F0F9FF' }, // Cloud Mist Blue
  'Mizoram': { primary: '#D97706', secondary: '#B45309', bg: '#FEF3C7' }, // Puanchei Golden Weave
  'Nagaland': { primary: '#991B1B', secondary: '#7F1D1D', bg: '#FEF2F2' }, // Hornbill Crimson
  'Sikkim': { primary: '#2563EB', secondary: '#1D4ED8', bg: '#EFF6FF' }, // Himalayan Brocade Blue
  'Tripura': { primary: '#16A34A', secondary: '#15803D', bg: '#F0FDF4' }, // Rignai Bamboo Green
};

// Default fallback regional festivals for instant 0ms rendering across all 28 States
export const DEFAULT_STATE_FESTIVALS: Record<string, FestivalItem[]> = {
  'Punjab': [
    { name: 'Teej & Baisakhi Celebrations', dateRange: 'August 12 - August 28', culturalNote: 'Bright Phulkari embroidered dupattas, Patiala salwar suits, and hand-stitched Punjabi juttis.' },
    { name: 'Lohri & Shaadi Season', dateRange: 'October 15 - November 30', culturalNote: 'Royal Patiala suits, heavy zari sherwanis, and festive knitwear across Punjab.' }
  ],
  'Bihar': [
    { name: 'Hariyali & Kajari Teej', dateRange: 'August 14 - August 18', culturalNote: 'Women adorn vibrant green and red silk sarees with traditional gold jewelry and mehendi.' },
    { name: 'Chhath Puja & Festivities', dateRange: 'October 25 - November 5', culturalNote: 'Traditional Tussar silk sarees and embroidered kurtas celebrating Mithila heritage.' }
  ],
  'Uttar Pradesh': [
    { name: 'Lucknow Mahotsav & Festive Season', dateRange: 'August 15 - August 28', culturalNote: 'Elegant Lucknowi Chikankari kurtas and pastel ethnic suits decorated with intricate zardozi.' },
    { name: 'Dev Deepawali & Ganga Mahotsav', dateRange: 'November 10 - November 20', culturalNote: 'Banarasi silk sarees, brocades, and traditional drapes for holy city festivities.' }
  ],
  'West Bengal': [
    { name: 'Durga Puja Showcase', dateRange: 'September 15 - October 15', culturalNote: 'Red-bordered Garad silks, Jamdani drapes, designer ethnic wear, and festive footwear.' },
    { name: 'Poila Baisakh & Kali Puja', dateRange: 'October 20 - November 10', culturalNote: 'Handloom Taant sarees and festive cotton kurtas.' }
  ],
  'Maharashtra': [
    { name: 'Ganesh Chaturthi Utsav', dateRange: 'September 12 - September 22', culturalNote: 'Rich Paithani sarees, Nauvari drapes, and silk dhotis celebrating Lord Ganesha.' },
    { name: 'Gudi Padwa & Diwali Utsav', dateRange: 'October 20 - November 10', culturalNote: 'Kolhapuri chappals, silk Peshwai kurtas, and traditional gold jewelry.' }
  ],
  'Gujarat': [
    { name: 'Navratri Garba Mahotsav', dateRange: 'September 20 - October 10', culturalNote: 'Bandhani tie-dye, mirror-work Chaniya Cholis, and handcrafted Mojaris.' },
    { name: 'Uttarayan & Diwali Celebrations', dateRange: 'October 25 - November 15', culturalNote: 'Patola silks, embroidered kurtis, and festive footwear.' }
  ],
  'Rajasthan': [
    { name: 'Teej & Gangaur Utsav', dateRange: 'August 10 - August 25', culturalNote: 'Bandhani, Gota Patti, and royal Mewari silk lehengas.' },
    { name: 'Marwar & Pushkar Fair', dateRange: 'October 15 - November 15', culturalNote: 'Royal Jodhpuri kurtas, camel leather mojaris, and festive dupattas.' }
  ],
  'Tamil Nadu': [
    { name: 'Pongal & Harvest Festival', dateRange: 'January 10 - January 20', culturalNote: 'Kanchipuram gold zari silk sarees, Veshti Pattu sets, and temple jewelry.' },
    { name: 'Margazhi & Chithirai Utsav', dateRange: 'December 15 - January 15', culturalNote: 'Sungudi cotton sarees, Pattu Pavadai, and traditional ethnic drapes.' }
  ],
  'Karnataka': [
    { name: 'Mysore Dasara Grand Utsav', dateRange: 'October 1 - October 15', culturalNote: 'Pure Mysore gold zari silks, Kasuti embroidered sarees, and royal kurtas.' },
    { name: 'Ugadi & Karaga Celebrations', dateRange: 'March 20 - April 10', culturalNote: 'Traditional silk drapes, gold accessories, and ethnic footwear.' }
  ],
  'Kerala': [
    { name: 'Onam Harvest Celebrations', dateRange: 'August 20 - September 10', culturalNote: 'Kasavu off-white and gold sarees, handwoven Mundus, and festive jewelry.' },
    { name: 'Vishu & Attukal Utsav', dateRange: 'April 10 - April 20', culturalNote: 'Golden border drapes, silk shirts, and traditional footwear.' }
  ],
  'Andhra Pradesh': [
    { name: 'Sankranti & Ugadi Utsav', dateRange: 'January 12 - January 18', culturalNote: 'Dharmavaram zari silk sarees, Uppada tissue drapes, and traditional silk panche.' },
    { name: 'Visakha Utsav', dateRange: 'October 10 - November 5', culturalNote: 'Mangalagiri handlooms, silk kurtas, and festive South Indian accessories.' }
  ],
  'Telangana': [
    { name: 'Bathukamma Floral Festival', dateRange: 'September 25 - October 10', culturalNote: 'Pochampally Ikat silk sarees, Gadwal zari drapes, and vibrant festive jewelry.' },
    { name: 'Bonalu & Ugadi Celebrations', dateRange: 'July 15 - August 10', culturalNote: 'Handwoven Ikat kurtas, traditional silk drapes, and festive footwear.' }
  ],
  'Assam': [
    { name: 'Rongali & Bhogali Bihu Utsav', dateRange: 'April 12 - April 20', culturalNote: 'Golden Muga silk Mekhela Chadors, Eri silk shawls, and Gamosa motifs.' },
    { name: 'Ambubachi Mela & Durga Puja', dateRange: 'June 20 - July 5', culturalNote: 'Traditional handloom Assam silk sarees and ethnic bamboo accessories.' }
  ],
  'Odisha': [
    { name: 'Ratha Yatra & Raja Parba', dateRange: 'June 20 - July 10', culturalNote: 'Sambalpuri Ikat sarees, Pasapalli handloom drapes, and silver filigree jewelry.' },
    { name: 'Bali Jatra & Durga Puja', dateRange: 'October 15 - November 15', culturalNote: 'Kotpad handloom sarees, silk dhotis, and traditional ethnic footwear.' }
  ],
  'Madhya Pradesh': [
    { name: 'Lokrang & Chanderi Heritage Fair', dateRange: 'January 25 - February 5', culturalNote: 'Chanderi silk-cotton sarees, Maheshwari woven drapes, and zari kurtis.' },
    { name: 'Ganesh Utsav & Khajuraho Dance Fest', dateRange: 'September 10 - October 5', culturalNote: 'Handloom dupattas, ethnic embroidered jackets, and festive footwear.' }
  ],
  'Chhattisgarh': [
    { name: 'Bastar Dussehra Grand Celebration', dateRange: 'September 20 - October 25', culturalNote: 'Pure Kosa Tussar silk sarees, dhokra tribal jewelry, and handloom kurtas.' },
    { name: 'Rajim Kumbh & Teej', dateRange: 'February 15 - March 1', culturalNote: 'Earthy Kosa silk wear and traditional handwoven festive attire.' }
  ],
  'Haryana': [
    { name: 'Teej & Surajkund Craft Fair', dateRange: 'August 10 - August 20', culturalNote: 'Handloom suit sets, embroidered dupattas, and festive leather footwear.' },
    { name: 'Gita Jayanti & Diwali', dateRange: 'November 1 - November 20', culturalNote: 'Modern ethnic suits, designer sherwanis, and festive footwear.' }
  ],
  'Himachal Pradesh': [
    { name: 'Kullu Dussehra & Summer Fest', dateRange: 'October 5 - October 20', culturalNote: 'Kinnauri handwoven shawls, Himachali traditional caps, and warm Pashmina drapes.' },
    { name: 'Lahaul Losar & Minjar Mela', dateRange: 'February 10 - March 1', culturalNote: 'Embroidered woolen pherans, hand-knit shawls, and festive accessories.' }
  ],
  'Uttarakhand': [
    { name: 'Phool Dei & Nanda Devi Raj Jat', dateRange: 'March 10 - March 25', culturalNote: 'Pichora yellow-red zari dupattas, Garhwali woolens, and traditional jewelry.' },
    { name: 'Ganga Aarti & Autumn Festival', dateRange: 'October 10 - November 15', culturalNote: 'Handloom shawls, silk suit sets, and ethnic footwear.' }
  ],
  'Jammu & Kashmir': [
    { name: 'Saffron & Tulip Festival', dateRange: 'March 25 - April 15', culturalNote: 'Hand-embroidered Aari & Tilla work Kashmiri Pherans, Pashmina shawls, and Pathani suits.' },
    { name: 'Eid & Winter Festive Season', dateRange: 'October 1 - November 20', culturalNote: 'Royal silk pherans, Tilla embroidery dupattas, and handcrafted leather footwear.' }
  ],
  'Jammu and Kashmir': [
    { name: 'Saffron & Tulip Festival', dateRange: 'March 25 - April 15', culturalNote: 'Hand-embroidered Aari & Tilla work Kashmiri Pherans, Pashmina shawls, and Pathani suits.' },
    { name: 'Eid & Winter Festive Season', dateRange: 'October 1 - November 20', culturalNote: 'Royal silk pherans, Tilla embroidery dupattas, and handcrafted leather footwear.' }
  ],
  'Jharkhand': [
    { name: 'Sarhul & Karam Festival', dateRange: 'March 20 - April 10', culturalNote: 'Tussar silk sarees, handloom tribal prints, and festive cotton kurtas.' },
    { name: 'Chhath Puja & Durga Puja', dateRange: 'October 15 - November 10', culturalNote: 'Traditional Tussar drapes, silk kurtas, and ethnic accessories.' }
  ],
  'Goa': [
    { name: 'Goa Carnival & Shigmo Utsav', dateRange: 'February 15 - March 15', culturalNote: 'Linen shirts, coastal resort wear, and vibrant Shigmo festive outfits.' },
    { name: 'Feast of St. Francis & Sao Joao', dateRange: 'June 20 - June 30', culturalNote: 'Floral resort dresses, casual fusion wear, and festive footwear.' }
  ],
  'Sikkim': [
    { name: 'Losar & Pang Lhabsol Utsav', dateRange: 'February 10 - February 28', culturalNote: 'Pure silk brocade Bakhu / Kho outfits, handwoven Sikkimese jackets, and woolens.' },
    { name: 'Saga Dawa Festival', dateRange: 'May 20 - June 10', culturalNote: 'Traditional Tibetan silk wraps and festive Himalayan drapes.' }
  ],
  'Meghalaya': [
    { name: 'Shad Suk Mynsiem & Wangala', dateRange: 'April 5 - April 20', culturalNote: 'Organic Eri silk Jainsem sets, Khasi gold jewelry, and handwoven wraps.' },
    { name: 'Autumn Festival & Christmas', dateRange: 'November 1 - December 25', culturalNote: 'Designer Eri silk shawls, modern streetwear, and winter accessories.' }
  ],
  'Tripura': [
    { name: 'Kharchi Puja & Garia Festival', dateRange: 'July 10 - July 25', culturalNote: 'Handwoven Rignai & Risa traditional outfits with gold embroidery.' },
    { name: 'Durga Puja & Diwali', dateRange: 'October 10 - November 5', culturalNote: 'Tripuri handloom sarees, silk kurtas, and ethnic bamboo jewelry.' }
  ],
  'Nagaland': [
    { name: 'Hornbill Cultural Festival', dateRange: 'December 1 - December 10', culturalNote: 'Authentic handwoven Naga tribal motif shawls, festive wraps, and brass accessories.' },
    { name: 'Sekrenyi & Moatsu Festival', dateRange: 'February 20 - May 10', culturalNote: 'Tribal weave attire, modern ethnic fusion, and handcrafted boots.' }
  ],
  'Mizoram': [
    { name: 'Chapchar Kut Spring Festival', dateRange: 'March 1 - March 10', culturalNote: 'Traditional Puanchei handloom dresses, red and black woven Puans, and accessories.' },
    { name: 'Mim Kut & Anthurium Festival', dateRange: 'September 15 - October 10', culturalNote: 'Handwoven Mizo wraps, cotton Kurtis, and festive footwear.' }
  ],
  'Manipur': [
    { name: 'Yaoshang & Ningol Chakouba', dateRange: 'March 15 - March 25', culturalNote: 'Handloom Phanek & Innaphi silk drapes with delicate lotus motifs.' },
    { name: 'Sangai Festival & Lui-Ngai-Ni', dateRange: 'November 20 - November 30', culturalNote: 'Manipuri silk sarees, traditional dhotis, and handcrafted jewelry.' }
  ],
  'Arunachal Pradesh': [
    { name: 'Solung & Losar Festival', dateRange: 'September 1 - September 10', culturalNote: 'Handwoven Gale tribal wrap dresses, beaded necklaces, and woven coats.' },
    { name: 'Nyokum Yullo Festival', dateRange: 'February 20 - February 28', culturalNote: 'Traditional Nyishi red-black striped wraps and handloom jackets.' }
  ],
};

export function CityThemeProvider({ children }: { children: React.ReactNode }) {
  const [isManualOverride, setIsManualOverride] = useState<boolean>(() => {
    return storage.getItem('user_manual_override') === 'true';
  });

  const [city, setCity] = useState<string>(() => storage.getItem('user_city') || 'Patiala');
  const [state, setState] = useState<string>(() => storage.getItem('user_state') || 'Punjab');
  const [cityResolvedInfo, setCityResolvedInfo] = useState<{ cached?: boolean; fallbackUsed?: boolean } | null>({ cached: true, fallbackUsed: false });

  // Get current system date/time from user's device
  const getUserDateString = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const [userDeviceDate] = useState<string>(getUserDateString());

  // Initialize festivals immediately with instant regional default
  const [festivals, setFestivals] = useState<FestivalItem[]>(() => {
    const initialState = storage.getItem('user_state') || 'Punjab';
    return DEFAULT_STATE_FESTIVALS[initialState] || [
      {
        name: `${initialState} Festive Celebration`,
        dateRange: 'Upcoming Season',
        culturalNote: `Vibrant festive ethnic wear and traditional attire tailored for celebrations across ${initialState}.`
      }
    ];
  });

  const [bannerData, setBannerData] = useState<BannerCopyData | null>(() => {
    const initialCity = storage.getItem('user_city') || 'Patiala';
    const initialState = storage.getItem('user_state') || 'Punjab';
    return {
      headline: `${initialCity}'s Regional Festive Edit`,
      subtext: `Curated festive silks, hand-embroidered ethnic wear, and festive footwear for ${initialCity}, ${initialState}.`
    };
  });

  const [editorialError, setEditorialError] = useState<string | null>(null);

  const [isResolvingCity, setIsResolvingCity] = useState<boolean>(false);
  const [isFetchingEditorial, setIsFetchingEditorial] = useState<boolean>(false);

  // Fetch live Gemini editorial context passing user's actual device date/time
  const refreshEditorial = useCallback(async (cityName?: string, stateName?: string) => {
    const targetCity = cityName || city;
    const targetState = stateName || state;

    // 1. INSTANT ZERO-LATENCY LOCAL UPDATE
    const instantFestivals = DEFAULT_STATE_FESTIVALS[targetState] || [
      {
        name: `${targetState} Festive & Cultural Season`,
        dateRange: 'Upcoming Regional Window',
        culturalNote: `Vibrant festive ethnic wear and traditional attire tailored for celebrations across ${targetState}.`
      }
    ];
    setFestivals(instantFestivals);
    setBannerData({
      headline: `${targetCity}'s Regional Festive Edit`,
      subtext: `Curated festive silks, hand-embroidered ethnic wear, and festive footwear for ${targetCity}, ${targetState}.`
    });

    try {
      setIsFetchingEditorial(true);
      setEditorialError(null);

      const currentDateFromDevice = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      const res = await fetch('/api/editorial-context', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: targetCity,
          state: targetState,
          userDate: currentDateFromDevice
        })
      });

      if (!res.ok) {
        return;
      }

      const data = await res.json();
      if (data && Array.isArray(data.festivals) && data.festivals.length > 0) {
        setFestivals(data.festivals);
        setBannerData({
          headline: data.headline,
          subtext: data.subtext,
          cached: data.cached
        });
        setEditorialError(null);
      }
    } catch (e: any) {
      console.error("Failed to fetch editorial context:", e);
    } finally {
      setIsFetchingEditorial(false);
    }
  }, [city, state]);

  // Function to perform GPS / IP auto-detection
  const autoDetectLocationNow = useCallback(async () => {
    try {
      setIsResolvingCity(true);
      const loc = await detectUserLocation();
      if (loc.city && loc.state) {
        setCity(loc.city);
        setState(loc.state);
        storage.setItem('user_city', loc.city);
        storage.setItem('user_state', loc.state);
        await refreshEditorial(loc.city, loc.state);
      }
    } catch (err) {
      console.warn("Auto detect location failed:", err);
    } finally {
      setIsResolvingCity(false);
    }
  }, [refreshEditorial]);

  // Reset manual override and re-run auto-detect
  const resetToAutoDetect = useCallback(async () => {
    storage.removeItem('user_manual_override');
    setIsManualOverride(false);
    await autoDetectLocationNow();
  }, [autoDetectLocationNow]);

  // Trigger auto-detection on component mount UNLESS manual override is explicitly active
  useEffect(() => {
    const isOverride = storage.getItem('user_manual_override') === 'true';
    if (!isOverride) {
      autoDetectLocationNow();
    } else {
      refreshEditorial(city, state);
    }
  }, []);

  // Set city input with geocoding lookup (Manual Override)
  const setCityInput = async (cityName: string) => {
    const trimmed = cityName.trim();
    if (!trimmed) return;

    // 1. Instant client-side lookup from static dictionary if available
    const matchedCities = searchIndianCities(trimmed);
    if (matchedCities.length > 0) {
      const instantMatch = matchedCities[0];
      setCity(instantMatch.name);
      setState(instantMatch.state);
      storage.setItem('user_city', instantMatch.name);
      storage.setItem('user_state', instantMatch.state);
      storage.setItem('user_manual_override', 'true');
      setIsManualOverride(true);
      refreshEditorial(instantMatch.name, instantMatch.state);
    } else {
      const formatted = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
      setCity(formatted);
      storage.setItem('user_city', formatted);
      refreshEditorial(formatted, state);
    }

    try {
      setIsResolvingCity(true);
      const res = await fetch('/api/resolve-city', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: trimmed })
      });
      const data = await res.json();
      
      if (data.city && data.state) {
        setCity(data.city);
        setState(data.state);
        storage.setItem('user_city', data.city);
        storage.setItem('user_state', data.state);
        storage.setItem('user_manual_override', 'true');
        setIsManualOverride(true);
        setCityResolvedInfo({ cached: data.cached, fallbackUsed: data.fallbackUsed });
        
        refreshEditorial(data.city, data.state);
      }
    } catch (e) {
      console.error("City resolution failed:", e);
    } finally {
      setIsResolvingCity(false);
    }
  };

  return (
    <CityThemeContext.Provider value={{
      city,
      state,
      festivals,
      bannerData,
      editorialError,
      userDeviceDate,
      isResolvingCity,
      isFetchingEditorial,
      isManualOverride,
      cityResolvedInfo,
      setCityInput,
      refreshEditorial,
      autoDetectLocationNow,
      resetToAutoDetect
    }}>
      {children}
    </CityThemeContext.Provider>
  );
}

export function useCityTheme() {
  const context = useContext(CityThemeContext);
  if (context === undefined) {
    throw new Error('useCityTheme must be used within a CityThemeProvider');
  }
  return context;
}
