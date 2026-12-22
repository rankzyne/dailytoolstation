export type ToolCategoryId =
  | 'pdf'
  | 'image'
  | 'business'
  | 'calculators'
  | 'developer'
  | 'ai';

export interface ToolCategory {
  id: ToolCategoryId;
  name: string;
  description: string;
  href: string;
  colorClass: string;
  bgClass: string;
  iconBgClass: string;
  borderClass: string;
  comingSoon?: boolean;
}

export interface ToolItem {
  id: string;
  name: string;
  description: string;
  category: ToolCategoryId;
  categoryLabel: string;
  keywords: string[];
  iconName:
    | 'ImageDown'
    | 'Crop'
    | 'Eraser'
    | 'FilePlus2'
    | 'FileArchive'
    | 'FileImage'
    | 'Images'
    | 'UserSquare2'
    | 'QrCode'
    | 'FileText'
    | 'RefreshCw'
    | 'PenTool'
    | 'Scissors'
    | 'Calendar'
    | 'Calculator'
    | 'Percent'
    | 'Braces'
    | 'AlignLeft';
  iconColorClass: string;
  iconBgClass: string;
  featured: boolean;
  available: boolean;
}
