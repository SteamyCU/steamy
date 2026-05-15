import React, { useState } from 'react';
import { LucideIcon, Play, Rss, Share2, Twitter, Video, X, Loader2 } from 'lucide-react';

export interface SocialNetworkItem {
  id: string;
  name: string;
  icon: LucideIcon | any;
  brandColor: string;
  bgColor: string;
  textColor: string;
  iconColor: string;
  description: string;
  connected: boolean;
  username?: string;
  accountType?: string;
  avatar?: string;
  avatarText?: string;
}

interface SocialConnectionCardProps {
  network: SocialNetworkItem;
  theme: 'dark' | 'light';
  onToggleConnection: (id: string, connected: boolean) => void;
}

export const SocialConnectionCard: React.FC<SocialConnectionCardProps> = ({ network, theme, onToggleConnection }) => {
  const [isLoading, setIsLoading] = useState(false);
  const Icon = network.icon;

  const handleToggle = () => {
    setIsLoading(true);
    // Simulate OAuth / Disconnect delay
    setTimeout(() => {
      onToggleConnection(network.id, !network.connected);
      setIsLoading(false);
    }, 1200);
  };

  const bgCard = theme === 'dark' ? 'bg-[#141416]' : 'bg-white';
  const borderCol = theme === 'dark' ? 'border-[#26262A]' : 'border-[#E5E5E7]';

  return (
    <div className="space-y-3">
      <div className="flex items-center text-sm font-bold">
        <Icon className={`w-4 h-4 mr-2 ${network.iconColor}`} /> {network.name}
      </div>
      
      {network.connected ? (
                 <div className={`p-4 rounded-xl flex items-center justify-between ${bgCard} border ${borderCol} shadow-sm transition-all`}>
                    <div className="flex items-center space-x-3">
                      {network.avatar ? (
                        <img src={network.avatar} alt={network.username} className="w-8 h-8 rounded-full object-cover shrink-0" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                          <span className={`${network.iconColor} font-bold text-xs`}>{network.avatarText || network.name[0]}</span>
                        </div>
                      )}
                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{network.accountType || 'Cuenta profesional'}</p>
                        <p className="text-sm font-bold">{network.username || 'usuario'}</p>
                      </div>
                    </div>
                    <button 
                      onClick={handleToggle}
                      disabled={isLoading}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                      title="Desconectar"
                    >
                      {isLoading ? <Loader2 className="w-4 h-4 animate-spin text-red-500" /> : <X className="w-4 h-4" />}
                    </button>
                 </div>
      ) : (
                 <div 
                   onClick={handleToggle}
                   className={`p-4 rounded-xl flex items-center justify-between shadow-sm cursor-pointer hover:opacity-90 transition-opacity ${network.bgColor} ${network.textColor}`}
                   style={network.bgColor.startsWith('#') || network.bgColor.startsWith('rgb') ? { backgroundColor: network.bgColor } : {}}
                  >
                    <span className="text-sm font-medium flex items-center">
                      {isLoading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                      {isLoading ? 'Conectando...' : network.description}
                    </span>
                    <Icon className="w-5 h-5 opacity-70" />
                 </div>
      )}
    </div>
  );
};
