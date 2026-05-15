import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, Calendar, Wand2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../../lib/i18n';

interface SocialPost {
  id: string;
  network: 'facebook' | 'twitter' | 'linkedin' | 'instagram' | 'tiktok';
  content: string;
  mediaUrl?: string;
  scheduledTime: Date;
  status: 'draft' | 'scheduled' | 'published';
  author: string;
}

interface SocialCalendarProps {
  posts: SocialPost[];
  drafts?: SocialPost[];
  theme: 'dark' | 'light';
  accentColor: string;
  onDropPost?: (postId: string, newDate: Date) => void;
}

const getNetworkIcon = (network: string) => {
  switch (network) {
    case 'twitter': return <div className="text-blue-400">𝕏</div>;
    case 'linkedin': return <div className="text-blue-600">in</div>;
    case 'instagram': return <div className="text-pink-500">IG</div>;
    case 'facebook': return <div className="text-blue-600">f</div>;
    case 'tiktok': return <div>🎵</div>;
    default: return <div>🌐</div>;
  }
};

export const SocialCalendar: React.FC<SocialCalendarProps> = ({ posts, drafts = [], theme, accentColor, onDropPost }) => {
  const { t } = useLanguage();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [dragOverDay, setDragOverDay] = useState<number | null>(null);

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const dayNames = [
    t('day.0'), t('day.1'), t('day.2'), t('day.3'), t('day.4'), t('day.5'), t('day.6')
  ];

  // Prevent default behavior to allow drop
  const handleDragOver = (e: React.DragEvent, day: number) => {
    e.preventDefault();
    setDragOverDay(day);
  };

  const handleDragLeave = () => {
    setDragOverDay(null);
  };

  const handleDrop = (e: React.DragEvent, day: number) => {
    e.preventDefault();
    setDragOverDay(null);
    const postId = e.dataTransfer.getData('postId');
    if (postId && onDropPost) {
      const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day, 12, 0); // Default to noon
      onDropPost(postId, newDate);
    }
  };

  const handleDragStart = (e: React.DragEvent, postId: string) => {
    e.dataTransfer.setData('postId', postId);
    // Optional: make ghost image or some visual representaiton
    e.dataTransfer.effectAllowed = 'move';
  };

  const bgCard = theme === 'dark' ? 'bg-[#1C1C1F]' : 'bg-white';
  const borderCol = theme === 'dark' ? 'border-[#26262A]' : 'border-[#E5E5E7]';
  const textMain = theme === 'dark' ? 'text-[#F5F5F7]' : 'text-[#09090B]';
  const textSec = theme === 'dark' ? 'text-[#8A8A90]' : 'text-[#6E6E76]';

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start w-full">
      <div className={`p-8 rounded-[32px] ${bgCard} border ${borderCol} shadow-2xl flex-1 overflow-x-auto min-w-0 transition-all`}>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-[#7C5CFF]/10 flex items-center justify-center text-[#7C5CFF]">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                {t('social.calendar.title')}
              </h2>
              <p className={`text-xs ${textSec}`}>{t(`month.${currentDate.getMonth()}`)} {currentDate.getFullYear()}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 bg-black/5 dark:bg-white/5 p-1.5 rounded-2xl">
            <button onClick={handlePrevMonth} className={`p-2 rounded-xl hover:bg-white dark:hover:bg-[#26262A] transition-all shadow-sm ${textSec} hover:text-[#7C5CFF]`}>
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={handleNextMonth} className={`p-2 rounded-xl hover:bg-white dark:hover:bg-[#26262A] transition-all shadow-sm ${textSec} hover:text-[#7C5CFF]`}>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-3">
          {dayNames.map(day => (
            <div key={day} className={`pb-4 text-center text-[10px] font-black ${textSec} uppercase tracking-[0.2em]`}>
              {day}
            </div>
          ))}

          {Array.from({ length: firstDayOfMonth }).map((_, i) => (
            <div key={`empty-${i}`} className={`min-h-[140px] rounded-2xl bg-[#F4F4F5]/30 dark:bg-[#0A0A0B]/30 p-2 opacity-50`} />
          ))}

          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const currentCellDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
            const isToday = currentCellDate.toDateString() === new Date().toDateString();
            const isOver = dragOverDay === day;
            
            const dayPosts = posts.filter(post => {
              const postDate = new Date(post.scheduledTime);
              return postDate.getFullYear() === currentCellDate.getFullYear() &&
                     postDate.getMonth() === currentCellDate.getMonth() &&
                     postDate.getDate() === currentCellDate.getDate();
            });

            return (
              <div 
                key={day} 
                className={`min-h-[140px] rounded-2xl ${bgCard} border ${isOver ? 'border-[#7C5CFF] ring-2 ring-[#7C5CFF]/20 bg-[#7C5CFF]/5' : borderCol} p-3 transition-all relative group
                  hover:shadow-xl hover:border-[#7C5CFF]/30`}
                onDragOver={(e) => handleDragOver(e, day)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, day)}
              >
                <div className="flex justify-between items-start mb-3">
                  <span className={`text-sm font-bold w-7 h-7 flex items-center justify-center rounded-xl transition-colors
                    ${isToday ? 'bg-[#7C5CFF] text-white shadow-lg' : textSec + ' group-hover:text-current'}`}>
                    {day}
                  </span>
                  {dayPosts.length > 0 && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-[#7C5CFF]/10 text-[#7C5CFF]">
                      {dayPosts.length}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <AnimatePresence>
                    {dayPosts.map(post => (
                      <motion.div
                        layoutId={post.id}
                        key={post.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        draggable
                        onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent, post.id)}
                        className={`text-[10px] p-2.5 rounded-xl border ${borderCol} flex flex-col gap-1.5 cursor-grab active:cursor-grabbing backdrop-blur-md shadow-sm
                          ${post.status === 'published' ? 'bg-emerald-500/10 border-emerald-500/20' : 
                            post.status === 'scheduled' ? 'bg-blue-500/10 border-blue-500/20' : 
                            'bg-black/5 dark:bg-white/5'}
                          hover:shadow-md transition-all group/post`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 font-bold">
                            {getNetworkIcon(post.network)}
                            <span className="truncate max-w-[50px] opacity-60">
                              {new Date(post.scheduledTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                          </div>
                          {post.mediaUrl && <ImageIcon className="w-3 h-3 opacity-40" />}
                        </div>
                        <div className="line-clamp-2 leading-tight opacity-90 font-medium tracking-tight">
                          {post.content}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Drafts Sidebar */}
      <div className={`w-full lg:w-80 flex-shrink-0 p-6 rounded-[32px] ${bgCard} border ${borderCol} shadow-2xl flex flex-col h-[700px] transition-all`}>
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500">
             <Wand2 className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold tracking-tight uppercase">{t('social.calendar.drafts_sidebar')}</h3>
        </div>
        
        <p className={`text-xs ${textSec} mb-6 leading-relaxed`}>
          {t('social.calendar.drafts_desc')}
        </p>

        <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
          {drafts.length > 0 ? drafts.map(post => (
            <motion.div
              layoutId={post.id}
              key={post.id}
              draggable
              onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent, post.id)}
              className={`group p-4 rounded-2xl border ${borderCol} flex flex-col gap-3 cursor-grab active:cursor-grabbing bg-black/5 dark:bg-white/5 hover:bg-white dark:hover:bg-[#26262A] hover:shadow-xl hover:border-[#7C5CFF]/30 transition-all`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold">
                  {getNetworkIcon(post.network)}
                  <span className="capitalize text-xs tracking-tight">{post.network}</span>
                </div>
                {post.mediaUrl && <ImageIcon className="w-4 h-4 opacity-40" />}
              </div>
              <div className="line-clamp-4 text-xs leading-relaxed opacity-80 font-medium">
                {post.content}
              </div>
              <div className="pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-[10px] font-bold text-[#7C5CFF]">{t('social.dashboard.ready_to_schedule')}</span>
                <Calendar className="w-3.5 h-3.5 text-[#7C5CFF]" />
              </div>
            </motion.div>
          )) : (
            <div className="flex flex-col items-center justify-center py-16 opacity-30">
              <Calendar className="w-12 h-12 mb-4" />
              <p className={`text-sm font-bold`}>{t('social.calendar.no_drafts')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
