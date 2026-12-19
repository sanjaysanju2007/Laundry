import React from 'react';
import {
  BarChart3,
  ClipboardList,
  Compass,
  Heart,
  Home,
  LayoutDashboard,
  PackageCheck,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import type { AppRole, CustomerTab, PartnerTab } from '../../types/rinsely';

interface FloatingNavProps {
  role: AppRole;
  customerTab: CustomerTab;
  partnerTab: PartnerTab;
  onCustomerTabChange: (tab: CustomerTab) => void;
  onPartnerTabChange: (tab: PartnerTab) => void;
  activeOrderCount?: number;
  pendingPartnerCount?: number;
}

export const FloatingNav: React.FC<FloatingNavProps> = ({
  role,
  customerTab,
  partnerTab,
  onCustomerTabChange,
  onPartnerTabChange,
  activeOrderCount = 0,
  pendingPartnerCount = 0,
}) => {
  const customerItems: { id: CustomerTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: <Home size={19} strokeWidth={2.1} /> },
    { id: 'explore', label: 'Explore', icon: <Compass size={19} strokeWidth={2.1} /> },
    {
      id: 'orders',
      label: 'Orders',
      icon: <PackageCheck size={19} strokeWidth={2.1} />,
      badge: activeOrderCount,
    },
    { id: 'favorites', label: 'Favorites', icon: <Heart size={19} strokeWidth={2.1} /> },
    { id: 'profile', label: 'Profile', icon: <User size={19} strokeWidth={2.1} /> },
  ];

  const partnerItems: { id: PartnerTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={19} strokeWidth={2.1} /> },
    {
      id: 'orders',
      label: 'Orders',
      icon: <ClipboardList size={19} strokeWidth={2.1} />,
      badge: pendingPartnerCount,
    },
    { id: 'services', label: 'Services', icon: <SlidersHorizontal size={19} strokeWidth={2.1} /> },
    { id: 'earnings', label: 'Earnings', icon: <BarChart3 size={19} strokeWidth={2.1} /> },
    { id: 'profile', label: 'Profile', icon: <User size={19} strokeWidth={2.1} /> },
  ];

  const items = role === 'customer' ? customerItems : partnerItems;

  return (
    <div className="rns-bottom-nav-wrap">
      <nav className="rns-bottom-nav" aria-label="Primary Navigation">
        {items.map((item) => {
          const isActive =
            role === 'customer' ? customerTab === item.id : partnerTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`rns-nav-item ${isActive ? 'is-active' : ''}`}
              onClick={() =>
                role === 'customer'
                  ? onCustomerTabChange(item.id as CustomerTab)
                  : onPartnerTabChange(item.id as PartnerTab)
              }
              aria-current={isActive ? 'page' : undefined}
            >
              <div style={{ position: 'relative', display: 'inline-flex' }}>
                {item.icon}
                {item.badge && item.badge > 0 ? (
                  <span
                    style={{
                      position: 'absolute',
                      top: -3,
                      right: -7,
                      minWidth: 15,
                      height: 15,
                      padding: '0 4px',
                      borderRadius: 99,
                      background: 'var(--accent-blue)',
                      color: '#fff',
                      fontSize: 9.5,
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 6px rgba(85,119,255,0.45)',
                    }}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
