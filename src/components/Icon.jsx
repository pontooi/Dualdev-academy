import {
  ArrowLeft, ArrowRight, ArrowUpRight, Award, BadgeCheck, BookOpen, BookOpenCheck, Braces, ChartBar, Check, CheckCheck,
  ChevronDown, ChevronLeft, ChevronRight, CircleHelp, CircleCheck, CircleX, ClipboardCopy, Clock, Code2, Compass, Cookie, Copy,
  Database, Download, ExternalLink, Eye, EyeOff, FileText, Filter, Fingerprint, Flame, FlaskConical, Footprints, Gem, GraduationCap,
  House, Info, KeyRound, Layers, LayoutDashboard, Lightbulb, Library, ListChecks, ListTodo, Lock, LogOut, Map, Medal, Menu, Minus,
  MonitorPlay, Moon, NotebookPen, Palette, PanelLeft, Play, Plus, RefreshCw, RotateCcw, Route, Save, ScrollText, Search, Settings, ShieldCheck, Sun,
  Sparkles, Star, Target, Terminal, Timer, Trash2, Trophy, Type, Upload, User, Volume2, X, Zap, Circle,
} from 'lucide-react';

const ICONS = {
  ArrowLeft, ArrowRight, ArrowUpRight, Award, BadgeCheck, BookOpen, BookOpenCheck, Braces, ChartBar, Check, CheckCheck,
  ChevronDown, ChevronLeft, ChevronRight, CircleHelp, CircleCheck, CircleX, ClipboardCopy, Clock, Code2, Compass, Cookie, Copy,
  Database, Download, ExternalLink, Eye, EyeOff, FileText, Filter, Fingerprint, Flame, FlaskConical, Footprints, Gem, GraduationCap,
  House, Info, KeyRound, Layers, LayoutDashboard, Lightbulb, Library, ListChecks, ListTodo, Lock, LogOut, Map, Medal, Menu, Minus,
  MonitorPlay, Moon, NotebookPen, Palette, PanelLeft, Play, Plus, RefreshCw, RotateCcw, Route, Save, ScrollText, Search, Settings, ShieldCheck, Sun,
  Sparkles, Star, Target, Terminal, Timer, Trash2, Trophy, Type, Upload, User, Volume2, X, Zap, Circle,
};

export function Icon({ name, size = 18, strokeWidth = 1.75, className, ...rest }) {
  const Cmp = ICONS[name] || Circle;
  return <Cmp size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" focusable="false" {...rest} />;
}

export const ICON_NAMES = Object.keys(ICONS);
