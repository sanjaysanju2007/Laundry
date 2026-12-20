import React from 'react';
import { motion } from 'framer-motion';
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
import { useOverlayContext } from '../../context/overlayHooks';
import { useUISound } from '../../hooks/useUISound';

export interface LiquidGlassNavigationProps {
  role: AppRole;
  customerTab: CustomerTab;
  partnerTab: PartnerTab;
  onCustomerTabChange: (tab: CustomerTab) => void;
  onPartnerTabChange: (tab: PartnerTab) => void;
  activeOrderCount?: number;
  pendingPartnerCount?: number;
}

interface NavDestination {
  id: string;
  label: string;
  icon: (active: boolean) => React.ReactNode;
  badge?: number;
}

export const LiquidGlassNavigation: React.FC<LiquidGlassNavigationProps> = ({
  role,
  customerTab,
  partnerTab,
  onCustomerTabChange,
  onPartnerTabChange,
  activeOrderCount = 0,
  pendingPartnerCount = 0,
}) => {
  const customerItems: NavDestination[] = [
    {
      id: 'home',
      label: 'Home',
      icon: (active) => <Home size={20} strokeWidth={active ? 2.4 : 1.9} />,
    },
    {
      id: 'explore',
      label: 'Explore',
      icon: (active) => <Compass size={20} strokeWidth={active ? 2.4 : 1.9} />,
    },
    {
      id: 'orders',
      label: 'Orders',
      icon: (active) => <PackageCheck size={20} strokeWidth={active ? 2.4 : 1.9} />,
      badge: activeOrderCount,
    },
    {
      id: 'favorites',
      label: 'Favorites',
      icon: (active) => (
        <Heart
          size={20}
          strokeWidth={active ? 2.4 : 1.9}
          fill={active ? 'currentColor' : 'none'}
        />
      ),
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: (active) => <User size={20} strokeWidth={active ? 2.4 : 1.9} />,
    },
  ];

  const partnerItems: NavDestination[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: (active) => <LayoutDashboard size={20} strokeWidth={active ? 2.4 : 1.9} />,
    },
    {
      id: 'orders',
      label: 'Orders',
      icon: (active) => <ClipboardList size={20} strokeWidth={active ? 2.4 : 1.9} />,
      badge: pendingPartnerCount,
    },
    {
      id: 'services',
      label: 'Services',
      icon: (active) => <SlidersHorizontal size={20} strokeWidth={active ? 2.4 : 1.9} />,
    },
    {
      id: 'earnings',
      label: 'Earnings',
      icon: (active) => <BarChart3 size={20} strokeWidth={active ? 2.4 : 1.9} />,
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: (active) => <User size={20} strokeWidth={active ? 2.4 : 1.9} />,
    },
  ];

  const { play } = useUISound();
  const { shouldHideBottomNav } = useOverlayContext();
  const items = role === 'customer' ? customerItems : partnerItems;
  const activeId = role === 'customer' ? customerTab : partnerTab;

  if (shouldHideBottomNav) {
    return null;
  }

  return (
    <div className="rns-bottom-nav-wrap">
      <nav className="rns-bottom-nav rns-lg-dock" aria-label="Primary Navigation">
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.92 }}
              transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className={`rns-nav-item ${isActive ? 'is-active' : ''}`}
              onClick={() => {
                if (isActive) return;
                play('tap');
                if (role === 'customer') {
                  onCustomerTabChange(item.id as CustomerTab);
                } else {
                  onPartnerTabChange(item.id as PartnerTab);
                }
              }}
              aria-current={isActive ? 'page' : undefined}
              aria-label={item.label}
            >
              {isActive && (
                <motion.span
                  layoutId={`rns-dock-indicator-${role}`}
                  className="rns-lg-dock-indicator"
                  transition={{
                    type: 'spring',
                    stiffness: 420,
                    damping: 32,
                    mass: 0.8,
                  }}
                />
              )}

              <span className="rns-lg-dock-icon">
                {item.icon(isActive)}
                {item.badge && item.badge > 0 ? (
                  <span className="rns-lg-dock-badge" aria-label={`${item.badge} active`}>
                    {item.badge}
                  </span>
                ) : null}
              </span>
              <span className="rns-lg-dock-label">{item.label}</span>
            </motion.button>
          );
        })}
      </nav>
    </div>
  );
};
