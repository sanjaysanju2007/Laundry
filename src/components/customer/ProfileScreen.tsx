import React, { useState } from 'react';
import {
  Bell,
  ChevronRight,
  CreditCard,
  Heart,
  HelpCircle,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { LaundryShop, SavedAddress } from '../../types/rinsely';
import { useUISound } from '../../hooks/useUISound';
import { BottomSheet, StatusBadge } from '../ui/GlassPrimitives';
import { GlassToggle } from '../ui/GlassToggle';
import { ShopCard } from '../ui/ShopCard';

interface FavoritesScreenProps {
  shops: LaundryShop[];
  favorites: string[];
  onToggleFavorite: (shopId: string) => void;
  onSelectShop: (shop: LaundryShop) => void;
}

export const FavoritesScreen: React.FC<FavoritesScreenProps> = ({
  shops,
  favorites,
  onToggleFavorite,
  onSelectShop,
}) => {
  const favShops = shops.filter((s) => favorites.includes(s.id));

  return (
    <div className="rns-page-pad rns-animate-in">
      <div style={{ marginBottom: 16 }}>
        <h1 className="rns-type-page">Saved ateliers</h1>
        <p className="rns-type-support" style={{ marginTop: 3 }}>
          Your favorite local laundry and dry-clean partners
        </p>
      </div>

      {favShops.length === 0 ? (
        <div className="rns-card" style={{ padding: 28, textAlign: 'center' }}>
          <Heart size={28} color="#125BCE" style={{ marginBottom: 8 }} />
          <div style={{ fontSize: 15, fontWeight: 700 }}>No saved ateliers yet</div>
          <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 4 }}>
            Tap the heart icon on any shop to keep it handy for quick bookings.
          </p>
        </div>
      ) : (
        <div className="rns-fav-grid" style={{ display: 'grid', gap: 14 }}>
          {favShops.map((shop) => (
            <ShopCard
              key={shop.id}
              shop={shop}
              isFavorite
              onToggleFavorite={onToggleFavorite}
              onSelect={onSelectShop}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface ProfileScreenProps {
  userName: string;
  addresses: SavedAddress[];
  onAddAddress: (addr: SavedAddress) => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onOpenFavorites: () => void;
  onOpenVault: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  userName,
  addresses,
  onAddAddress,
  reducedMotion,
  onToggleReducedMotion,
  onOpenFavorites,
  onOpenVault,
}) => {
  const { soundEnabled, setSoundEnabled } = useUISound();
  const [notificationsOn, setNotificationsOn] = useState(true);
  const [activeSheet, setActiveSheet] = useState<'addresses' | 'payments' | 'help' | 'privacy' | null>(
    null
  );
  const [newLabel, setNewLabel] = useState('');
  const [newAddr, setNewAddr] = useState('');

  const handleSaveAddress = () => {
    if (!newLabel.trim() || !newAddr.trim()) return;
    onAddAddress({
      id: `addr-${Date.now()}`,
      label: newLabel.trim(),
      address: newAddr.trim(),
      landmark: 'Added via Profile',
      isDefault: false,
    });
    setNewLabel('');
    setNewAddr('');
  };

  return (
    <div className="rns-page-pad rns-animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 className="rns-type-page">Profile</h1>
        <StatusBadge variant="demo" label="Customer" />
      </div>

      {/* User Card */}
      <div
        className="rns-glass-strong"
        style={{
          padding: 16,
          borderRadius: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 20,
            background: 'linear-gradient(135deg, #125BCE 0%, #2878F0 100%)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 20,
            fontWeight: 800,
            flexShrink: 0,
          }}
        >
          {userName.charAt(0).toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 17, fontWeight: 800 }}>{userName}</div>
          <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>+91 98450 22190 • Bengaluru</div>
          <div style={{ marginTop: 6 }}>
            <StatusBadge variant="verified" label="RINSELY Plus Member" />
          </div>
        </div>
      </div>

      {/* ClothCare Vault Protection Card */}
      <button
        type="button"
        onClick={onOpenVault}
        className="rns-glass-prismatic"
        style={{
          width: '100%',
          padding: 15,
          borderRadius: 22,
          marginBottom: 12,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          textAlign: 'left',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 13,
              background: 'linear-gradient(135deg, #397BFF 0%, #65E5E8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 16px rgba(57,123,255,0.28)',
            }}
          >
            <ShieldCheck size={19} color="#FFFFFF" />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--ink-graphite)' }}>
              ClothCare Vault
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
              Before/After photos, approvals &amp; fair dispute review
            </div>
          </div>
        </div>
        <ChevronRight size={18} color="#397BFF" />
      </button>

      {/* Settings List */}
      <div className="rns-card" style={{ padding: 6, marginBottom: 16 }}>
        {[
          {
            icon: <MapPin size={17} color="#125BCE" />,
            title: 'Saved Addresses',
            sub: `${addresses.length} locations saved`,
            onClick: () => setActiveSheet('addresses'),
          },
          {
            icon: <CreditCard size={17} color="#16B8A6" />,
            title: 'Payment Methods',
            sub: 'UPI & HDFC Visa •••• 4821',
            onClick: () => setActiveSheet('payments'),
          },
          {
            icon: <Heart size={17} color="#DF3F58" />,
            title: 'Favorite Shops',
            sub: 'Quick access to trusted ateliers',
            onClick: onOpenFavorites,
          },
          {
            icon: <HelpCircle size={17} color="#16A36E" />,
            title: 'Help & Support',
            sub: 'Garment care guarantee & FAQs',
            onClick: () => setActiveSheet('help'),
          },
          {
            icon: <Lock size={17} color="#4E556B" />,
            title: 'Privacy Settings',
            sub: 'Location & data preferences',
            onClick: () => setActiveSheet('privacy'),
          },
        ].map((row, idx, arr) => (
          <button
            key={row.title}
            type="button"
            onClick={row.onClick}
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              borderBottom: idx < arr.length - 1 ? '1px solid rgba(32,35,49,0.06)' : 'none',
              padding: '13px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 11,
                  background: 'var(--bg-pearl)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {row.icon}
              </div>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink-graphite)' }}>{row.title}</div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{row.sub}</div>
              </div>
            </div>
            <ChevronRight size={16} color="var(--ink-muted)" />
          </button>
        ))}
      </div>

      {/* Preferences Toggles */}
      <div className="rns-card" style={{ padding: '6px 12px' }}>
        <div
          style={{
            padding: '12px 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(32,35,49,0.06)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bell size={17} color="#125BCE" />
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>Order Push Alerts</div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Live stage &amp; rider updates</div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={notificationsOn}
            onChange={() => setNotificationsOn(!notificationsOn)}
            aria-label="Toggle notifications"
            style={{ width: 18, height: 18, accentColor: '#125BCE', cursor: 'pointer' }}
          />
        </div>

        <div
          style={{
            padding: '12px 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(32,35,49,0.06)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sparkles size={17} color="#16B8A6" />
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>Reduce Motion</div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Minimize spring &amp; float animations</div>
            </div>
          </div>
          <GlassToggle
            checked={reducedMotion}
            onChange={() => onToggleReducedMotion()}
            ariaLabel="Toggle reduced motion"
          />
        </div>

        <div
          style={{
            padding: '12px 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {soundEnabled ? (
              <Volume2 size={17} color="#125BCE" />
            ) : (
              <VolumeX size={17} color="#5F7584" />
            )}
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>Interface Sounds</div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Soft clicks, likes &amp; booking chimes</div>
            </div>
          </div>
          <GlassToggle
            checked={soundEnabled}
            onChange={setSoundEnabled}
            ariaLabel="Toggle interface sounds"
          />
        </div>
      </div>

      {/* Bottom Sheets for Profile Sub-sections */}
      <BottomSheet
        open={activeSheet === 'addresses'}
        onClose={() => setActiveSheet(null)}
        title="Saved Addresses"
        subtitle="Manage doorstep pickup locations"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {addresses.map((a) => (
            <div key={a.id} className="rns-card" style={{ padding: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{a.label}</div>
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>{a.address}</div>
            </div>
          ))}
          <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input
              className="rns-input"
              placeholder="Label (e.g., Parents Home)"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
            />
            <input
              className="rns-input"
              placeholder="Full street address"
              value={newAddr}
              onChange={(e) => setNewAddr(e.target.value)}
            />
            <button type="button" className="rns-btn rns-btn-primary" onClick={handleSaveAddress}>
              Add Address
            </button>
          </div>
        </div>
      </BottomSheet>

      <BottomSheet
        open={activeSheet === 'payments'}
        onClose={() => setActiveSheet(null)}
        title="Payment Methods"
        subtitle="Demo payment instruments"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="rns-card" style={{ padding: 14 }}>
            <div style={{ fontSize: 13.5, fontWeight: 700 }}>UPI • aarav@okicici</div>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>Default instant UPI</div>
          </div>
          <div className="rns-card" style={{ padding: 14 }}>
            <div style={{ fontSize: 13.5, fontWeight: 700 }}>HDFC Millennia Visa •••• 4821</div>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>Expires 09/28</div>
          </div>
        </div>
      </BottomSheet>

      <BottomSheet
        open={activeSheet === 'help'}
        onClose={() => setActiveSheet(null)}
        title="Help & Support"
        subtitle="RINSELY Care Concierge"
      >
        <div className="rns-card" style={{ padding: 14, fontSize: 13, lineHeight: 1.5, color: 'var(--ink-secondary)' }}>
          <p>
            <strong>Garment Protection:</strong> Every order handled by a verified RINSELY atelier is covered up to ₹5,000 against accidental damage.
          </p>
          <p style={{ marginTop: 10 }}>
            <strong>Support Hours:</strong> 7:00 AM – 11:00 PM IST daily.
          </p>
        </div>
      </BottomSheet>

      <BottomSheet
        open={activeSheet === 'privacy'}
        onClose={() => setActiveSheet(null)}
        title="Privacy Settings"
      >
        <div className="rns-card" style={{ padding: 14, fontSize: 13, lineHeight: 1.5, color: 'var(--ink-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <User size={16} color="#125BCE" />
            <strong>Local Demo Storage</strong>
          </div>
          All data in this prototype runs locally in your browser session. No personal data is transmitted to external servers.
        </div>
      </BottomSheet>
    </div>
  );
};
