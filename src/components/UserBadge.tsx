import React from "react";
import { User } from "lucide-react";

interface UserBadgeProps {
  avatar?: string | null;
  name?: string | null;
  size?: "sm" | "md" | "lg";
  showName?: boolean;
  subText?: string;
  className?: string;
}

export default function UserBadge({ 
  avatar, 
  name, 
  size = "sm", 
  showName = true,
  subText,
  className = ""
}: UserBadgeProps) {
  // 尺寸映射
  const sizeMap = {
    sm: { box: "w-6 h-6", icon: 12, text: "text-xs" },
    md: { box: "w-9 h-9", icon: 16, text: "text-sm" },
    lg: { box: "w-12 h-12", icon: 20, text: "text-base" },
  };
  
  const s = sizeMap[size];
  const displayName = name || "知阁用户";
  const isColorAvatar = avatar?.startsWith("bg-"); // 兼容旧版色块头像

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`${s.box} rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-sm`}>
        {avatar && !isColorAvatar ? (
          <img src={avatar} alt={displayName} className="w-full h-full object-cover" />
        ) : (
          <div className={`w-full h-full flex items-center justify-center ${isColorAvatar ? avatar : 'bg-slate-200 text-slate-400'}`}>
             {isColorAvatar ? (name?.charAt(0) || 'U') : <User size={s.icon} />}
          </div>
        )}
      </div>
      
      {showName && (
        <div className="flex flex-col min-w-0">
            <span className={`font-bold text-slate-700 truncate ${s.text} leading-tight`}>
              {displayName}
            </span>
            {subText && (
              <span className="text-[10px] text-slate-400 font-medium truncate">{subText}</span>
            )}
        </div>
      )}
    </div>
  );
}