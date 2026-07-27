import React from 'react';
import { useCityTheme, STATE_ACCENTS } from '../../contexts/CityThemeContext';
import { BharatBreadcrumbs } from './BharatBreadcrumbs';
import { NearbyFestivalsShowcase } from '../regional/NearbyFestivalsShowcase';
import { Sparkles, ArrowRight, TrendingUp, Calendar, Compass } from 'lucide-react';

interface CityExperiencePageProps {
  city: string;
  onNavigateHome: () => void;
  onNavigateTrends: (cityName: string) => void;
  onNavigateFestivals: (cityName: string) => void;
  onChangeCityClick: () => void;
}

const STATE_HERO_IMAGES: Record<string, string> = {
  // NORTH INDIA
  'Punjab': 'https://plus.unsplash.com/premium_photo-1697730324062-c012bc98eb13?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'Haryana': 'https://cdnbbsr.s3waas.gov.in/s37b7a53e239400a13bd6be6c91c4f6c4e/uploads/bfi_thumb/2020051434-1-qnwxkdebwgr32ydktbr3hnqwmolnaj3yz1exg5t3u6.jpg',
  'Himachal Pradesh': 'https://images.unsplash.com/photo-1597167231350-d057a45dc868?q=80&w=1982&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'Jammu & Kashmir': 'https://www.tourmyindia.com/blog//wp-content/uploads/2014/02/Top-Things-to-Do-in-Jammu-and-Kashmir.jpg',
  'Jammu and Kashmir': 'https://www.tourmyindia.com/blog//wp-content/uploads/2014/02/Top-Things-to-Do-in-Jammu-and-Kashmir.jpg',
  'Uttarakhand': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSj8oGbEyiHi6Ey2jYDkStJrHl4QQIxLs4ZIpNzH_a7jpfV8PZLYjaajiv&s=10',
  'Delhi': 'https://plus.unsplash.com/premium_photo-1661919589683-f11880119fb7?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'Chandigarh': 'https://hblimg.mmtcdn.com/content/hubble/img/desttvimg/mmt/destination/m_Chandigarh_tv_destination_img_1_l_507_900.jpg',

  // WEST INDIA
  'Rajasthan': 'https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?q=80&w=1471&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'Gujarat': 'https://media.holidify.com/images/cmsuploads/compressed/11-The-Statue-of-Unity-A-Comprehensive-Guide_20240526132103.jpg',
  'Maharashtra': 'https://www.fabhotels.com/blog/wp-content/uploads/2019/05/Gateway-Of-India_600.jpg',
  'Goa': 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8Z29hfGVufDB8fDB8fHww',

  // EAST & CENTRAL INDIA
  'Bihar': 'https://images.unsplash.com/photo-1736235300171-eb8aa382b594?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'Jharkhand': 'https://plus.unsplash.com/premium_photo-1661904165347-369200d4bf72?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'Uttar Pradesh': 'https://plus.unsplash.com/premium_photo-1661962425238-aeb9b022a94b?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'West Bengal': 'https://images.unsplash.com/photo-1677306966234-367c40e489bf?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'Odisha': 'https://images.unsplash.com/photo-1639980290886-6bdd61c7582b?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'Madhya Pradesh': 'https://media.easemytrip.com/media/Blog/India/638645190531458036/63864519053145803662sutC.png',
  'Chhattisgarh': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNAikgngs-vyxzt6HLqypD23icrgWcAsumergUgVD03_V-SBD4K1nCDLg&s=10',

  // SOUTH INDIA
  'Tamil Nadu': 'https://s7ap1.scene7.com/is/image/incredibleindia/sri-ranganathaswamy-temple-tiruchirappalli-tamil-nadu-2-attr-hero?qlt=82&ts=1751459935016',
  'Karnataka': 'https://images.unsplash.com/photo-1659126574791-13313aa424bd?q=80&w=1632&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'Kerala': 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?q=80&w=1632&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'Telangana': 'https://staybook.in/_next/image?url=https%3A%2F%2Fstorage.googleapis.com%2Fimages.staybook.in%2Fthings-to-do%2Fhyderabad-charminar-instant-entry-ticket%2F0.jpg&w=1080&q=75',
  'Andhra Pradesh': 'https://images.unsplash.com/photo-1572333837703-3f5d7a24c714?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',

  // NORTH-EAST INDIA
  'Assam': 'https://images.nativeplanet.com/img/2014/04/03-1396521352-rhino.jpg',
  'Arunachal Pradesh': 'https://images.unsplash.com/photo-1672399452696-121553f9ece0?q=80&w=1025&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'Manipur': 'https://nateshwardanceacademy.com/wp-content/uploads/2015/10/chandigarh_fest_20130216_6_19.jpg?w=1000',
  'Meghalaya': 'https://s3.india.com/wp-content/uploads/2025/08/Meghalaya-Thumbnail.jpg##image/jpg',
  'Mizoram': 'https://riahrun.com/wp-content/uploads/2026/07/solomons-temple-aizawl-mizoram-1-attr-hero.jpg',
  'Nagaland': 'https://images.unsplash.com/photo-1542708993627-b6e5bbae43c4?q=80&w=1444&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'Sikkim': 'https://images.unsplash.com/photo-1573398643956-2b9e6ade3456?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'Tripura': 'https://specialplacesofindia.com/wp-content/uploads/2023/09/Untitled-design-22-1-1140x660-1-1024x593.jpg',
};

export function CityExperiencePage({
  city,
  onNavigateHome,
  onNavigateTrends,
  onNavigateFestivals,
  onChangeCityClick,
}: CityExperiencePageProps) {
  const { state, bannerData, isFetchingEditorial } = useCityTheme();
  const accent = STATE_ACCENTS[state] || STATE_ACCENTS['Bihar'];

  const heroImage = STATE_HERO_IMAGES[state] || STATE_HERO_IMAGES['Bihar'];

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col bg-gray-950 text-white relative overflow-hidden">
      
      {/* Dark Variant Breadcrumbs */}
      <BharatBreadcrumbs 
        items={[{ label: `${city}, ${state}` }]} 
        onHomeClick={onNavigateHome}
        variant="dark"
      />

      {/* Main Full-Height Hero Container */}
      <div className="flex-1 relative w-full flex flex-col justify-between p-6 sm:p-10 max-w-[1600px] mx-auto z-10">
        
        {/* Background Image & Overlay Scrims */}
        <div className="absolute inset-0 z-0">
          <img 
            src={heroImage} 
            alt={`${city} ${state} Lifestyle`}
            className="w-full h-full object-cover object-center brightness-75 scale-105 transition-transform duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/60 to-black/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />
          
          {/* Dynamic Color Accent Glow */}
          <div 
            className="absolute -top-24 -left-24 w-96 h-96 rounded-full opacity-30 blur-3xl pointer-events-none"
            style={{ backgroundColor: accent.primary }}
          />
        </div>

        {/* Top Bar inside Hero: Location Tag & Change City button */}
        <div className="relative z-20 flex items-center justify-between gap-4 pt-2 pb-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider bg-black/60 border border-white/20 backdrop-blur-md text-amber-300">
            <Compass className="w-4 h-4 text-[#FD913C]" />
            <span>{city}, {state}</span>
          </div>

          <button
            onClick={onChangeCityClick}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white text-xs font-black rounded-full border border-white/30 backdrop-blur-md transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95"
          >
            📍 Change City
          </button>
        </div>

        {/* Center Overlay Content */}
        <div className="relative z-20 max-w-3xl py-8 sm:py-12 space-y-4">
          
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-[#F13AB1] text-white shadow-md">
            <Sparkles className="w-3.5 h-3.5 fill-white" />
            <span>Bharat City Experience</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-white drop-shadow-lg">
            {isFetchingEditorial ? (
              <span className="inline-block w-3/4 h-14 bg-white/20 animate-pulse rounded-2xl"></span>
            ) : (
              bannerData?.headline || `${city}'s Regional Festive Edit`
            )}
          </h1>

          <p className="text-base sm:text-xl text-gray-200 font-medium leading-relaxed max-w-2xl drop-shadow-md">
            {isFetchingEditorial ? (
              <span className="inline-block w-full h-12 bg-white/20 animate-pulse rounded-2xl"></span>
            ) : (
              bannerData?.subtext || `Curated festive silks, hand-embroidered ethnic wear, and local trends for ${city}, ${state}.`
            )}
          </p>
        </div>

        {/* Bottom Bar: Action Buttons & Swipe Right Indicator */}
        <div className="relative z-20 flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-white/15">
          
          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
            <button
              onClick={() => onNavigateTrends(city)}
              className="flex-1 sm:flex-none px-6 py-3.5 bg-white text-gray-900 hover:bg-gray-100 active:scale-95 text-xs font-black rounded-xl shadow-xl transition-all flex items-center justify-center gap-2"
            >
              <TrendingUp className="w-4 h-4 text-[#F13AB1]" />
              <span>View City Trends</span>
            </button>

            <button
              onClick={() => onNavigateFestivals(city)}
              className="flex-1 sm:flex-none px-6 py-3.5 bg-[#F13AB1] hover:brightness-110 active:scale-95 text-white text-xs font-black rounded-xl shadow-xl transition-all flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4 fill-white" />
              <span>Browse Festivals</span>
            </button>
          </div>

          {/* Swipe Right Indicator */}
          <button 
            onClick={() => onNavigateFestivals(city)}
            className="group flex items-center gap-2 text-xs font-bold text-amber-300 hover:text-white transition-colors cursor-pointer"
          >
            <span>Swipe right to explore festivals</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

        </div>

      </div>

      {/* Automated Nearby Regional Festivals Showcase */}
      <div className="bg-gray-50 text-gray-900 py-6">
        <NearbyFestivalsShowcase />
      </div>
    </div>
  );
}
