import React from "react";
import {
  Check,
  CheckSquare,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  FileCheck,
  FolderArchive,
  FolderCheck,
  KeyRound,
  Layers,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Wallet,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  Check,
  CheckSquare,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  FileCheck,
  FolderArchive,
  FolderCheck,
  KeyRound,
  Layers,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Wallet,
};

export interface IconProps {
  name: string;
  size?: number;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({ name, size = 16, className = "" }) => {
  const Component = ICON_MAP[name] || Layers;
  return <Component size={size} className={className} />;
};
