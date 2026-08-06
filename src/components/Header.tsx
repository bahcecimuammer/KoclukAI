import React from 'react';
import { StudentProfile, UserAccount } from '../types';
import {
  GraduationCap,
  LayoutDashboard,
  BrainCircuit,
  Calendar,
  LineChart,
  FileText,
  UserPlus,
  BookOpenCheck,
  Sparkles,
  Users,
  Edit3,
  Shield,
  Heart,
  LogIn,
  Sliders,
  CheckCircle,
} from 'lucide-react';

interface HeaderProps {
  activeTab: 'overview' | 'analysis' | 'schedule' | 'exams' | 'reports' | 'chat';
  setActiveTab: (tab: 'overview' | 'analysis' | 'schedule' | 'exams' | 'reports' | 'chat') => void;
  profile: StudentProfile;
  studentsCount: number;
  currentUser: UserAccount;
  onOpenLoginModal: () => void;
  onOpenUserManagement: () => void;
  onOpenRosterModal: () => void;
  onOpenAddNewStudent: () => void;
  onOpenEditIntakeModal: () => void;
  onOpenStudyToolsModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  profile,
  studentsCount,
  currentUser,
  onOpenLoginModal,
  onOpenUserManagement,
  onOpenRosterModal,
  onOpenAddNewStudent,
  onOpenEditIntakeModal,
  onOpenStudyToolsModal,
}) => {
  const isAdmin = currentUser.role === 'admin';
  const isCoach = currentUser.role === 'coach';
  const isParent = currentUser.role === 'parent';
  const isStudent = currentUser.role === 'student';

  const canEditProfile = isAdmin || isCoach;
  const canAddStudent = isAdmin || isCoach;
  const canManageUsers = isAdmin;

  const getRoleBadgeUI = () => {
    switch (currentUser.role) {
      case 'admin':
        return {
          label: 'Yönetici (Tam Yetki)',
          bg: 'bg-purple-900 text-purple-200 border-purple-700',
          icon: <Shield className="w-3.5 h-3.5 text-purple-300" />,
        };
      case 'coach':
        return {
          label: 'Koç',
          bg: 'bg-blue-900 text-blue-200 border-blue-700',
          icon: <Users className="w-3.5 h-3.5 text-blue-300" />,
        };
      case 'parent':
        return {
          label: 'Veli Görünümü',
          bg: 'bg-emerald-900 text-emerald-200 border-emerald-700',
          icon: <Heart className="w-3.5 h-3.5 text-emerald-300" />,
        };
      case 'student':
        return {
          label: 'Öğrenci Görünümü',
          bg: 'bg-amber-900 text-amber-200 border-amber-700',
          icon: <GraduationCap className="w-3.5 h-3.5 text-amber-300" />,
        };
    }
  };

  const roleBadge = getRoleBadgeUI();

  return (
    <header className="bg-white text-[#1a1a1a] border-b border-[#e5e1d8] sticky top-0 z-40 shadow-xs">
      {/* Top Role & Login Bar */}
      <div className="bg-slate-900 text-slate-300 px-4 py-2 text-xs border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="text-slate-400 font-medium">Aktif Oturum:</span>
            <span className="font-bold text-white">{currentUser.name}</span>
            <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-2xs font-bold uppercase border ${roleBadge.bg}`}>
              {roleBadge.icon}
              <span>{roleBadge.label}</span>
            </span>
          </div>

          <div className="flex items-center space-x-2">
            {canManageUsers && (
              <button
                onClick={onOpenUserManagement}
                className="px-2.5 py-1 bg-purple-800 hover:bg-purple-700 text-white rounded-md text-2xs font-bold transition flex items-center space-x-1 border border-purple-600"
              >
                <Sliders className="w-3 h-3" />
                <span>Yönetici Paneli (Kullanıcılar & RolAtaması)</span>
              </button>
            )}

            <button
              onClick={onOpenLoginModal}
              className="px-2.5 py-1 bg-indigo-900 hover:bg-indigo-800 text-indigo-200 rounded-md text-2xs font-bold transition flex items-center space-x-1 border border-indigo-700 shadow-xs"
            >
              <LogIn className="w-3 h-3 text-indigo-300" />
              <span>Giriş Yap & Üye Ol</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between py-3 gap-3">
          {/* Brand Logo & Editorial Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-[#1e293b] flex items-center justify-center text-white font-bold shadow-xs">
              <GraduationCap className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0f172a] uppercase">
                  EĞİTİM KOÇLUĞU SİSTEMİ
                </h1>
              </div>
              <p className="text-[11px] font-bold text-[#64748b] tracking-widest uppercase">
                Veri Odaklı Performans Yönetimi & Bilimsel Koçluk
              </p>
            </div>
          </div>

          {/* Student Profile Quick Info & Action Buttons */}
          <div className="flex items-center space-x-2 flex-wrap">
            <div className="hidden lg:flex items-center space-x-3 bg-[#f8f7f4] px-3.5 py-1.5 rounded-xl border border-[#e5e1d8]">
              <div className="text-right text-xs">
                <p className="font-bold text-[#0f172a]">{profile.fullName}</p>
                <p className="text-[#64748b] text-[11px]">
                  {profile.grade} • Net: <span className="text-emerald-700 font-extrabold">{profile.lastExamNets.totalNet}</span> / {profile.targetNet}
                </p>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#1e293b] flex items-center justify-center text-white text-xs font-bold uppercase border border-[#0f172a]">
                {profile.fullName ? profile.fullName.split(' ').map(n => n[0]).join('').slice(0, 2) : 'ÖĞ'}
              </div>
            </div>

            {(isAdmin || isCoach) && (
              <button
                onClick={onOpenRosterModal}
                className="inline-flex items-center space-x-1.5 text-xs bg-[#1e293b] hover:bg-[#0f172a] text-white font-extrabold px-3 py-2 rounded-lg transition shadow-xs border border-slate-800"
                title="Kayıtlı Öğrenci Listesini Aç"
              >
                <Users className="h-4 w-4 text-amber-400" />
                <span>Öğrenciler</span>
                <span className="bg-amber-400 text-slate-950 font-black text-[10px] px-1.5 py-0.2 rounded-full">
                  {studentsCount}
                </span>
              </button>
            )}

            <button
              onClick={onOpenStudyToolsModal}
              className="inline-flex items-center space-x-1.5 text-xs bg-white hover:bg-[#f8f7f4] text-[#0f172a] font-bold px-2.5 py-2 rounded-lg border border-[#e5e1d8] transition shadow-2xs"
              title="Bilimsel Çalışma Teknikleri Rehberi"
            >
              <BookOpenCheck className="h-4 w-4 text-amber-600" />
              <span className="hidden sm:inline">Teknikler</span>
            </button>

            {canEditProfile && (
              <button
                onClick={onOpenEditIntakeModal}
                className="inline-flex items-center space-x-1.5 text-xs bg-white hover:bg-[#f8f7f4] text-[#0f172a] font-bold px-2.5 py-2 rounded-lg border border-[#e5e1d8] transition shadow-2xs"
                title="Mevcut Öğrencinin Görüşme / Profil Bilgilerini Düzenle"
              >
                <Edit3 className="h-4 w-4 text-slate-700" />
                <span className="hidden sm:inline">Profil Düzenle</span>
              </button>
            )}

            {canAddStudent && (
              <button
                onClick={onOpenAddNewStudent}
                className="inline-flex items-center space-x-1.5 text-xs bg-blue-600 hover:bg-blue-500 text-white font-bold px-2.5 py-2 rounded-lg transition shadow-2xs"
                title="Portföye Yeni Öğrenci Ekle"
              >
                <UserPlus className="h-4 w-4 text-white" />
                <span className="hidden sm:inline">Öğrenci Ekle</span>
              </button>
            )}
          </div>
        </div>

        {/* Mode Notice Banners for Parent / Student */}
        {(isParent || isStudent) && (
          <div className="mb-2 p-2 bg-indigo-50 border border-indigo-200 text-indigo-900 rounded-lg text-xs font-semibold flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>
                {isParent && `Veli Modu: Sayın Veli, çocuğunuz ${profile.fullName}'ın tüm verilerini görebilir ve Haftalık Program sekmesinden tamamlanan çalışma hedeflerini işaretleyebilirsiniz.`}
                {isStudent && `Öğrenci Modu: Sevgili ${profile.fullName}, çalışma hedeflerini tamamlandı olarak işaretleyebilir ve AI Koç Chat sekmesinden koçuna doğrudan mesaj/e-posta gönderebilirsin.`}
              </span>
            </div>
            <span className="text-2xs bg-white px-2 py-0.5 rounded border border-indigo-200 text-indigo-700 font-bold shrink-0">
              Yetkili Sınır Modu
            </span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex space-x-1 sm:space-x-2 border-t border-[#f1f5f9] overflow-x-auto py-2 scrollbar-none">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wide whitespace-nowrap transition ${
              activeTab === 'overview'
                ? 'bg-[#1e293b] text-white shadow-xs'
                : 'text-[#64748b] hover:bg-[#f8f7f4] hover:text-[#0f172a]'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Genel Bakış</span>
          </button>

          <button
            onClick={() => setActiveTab('analysis')}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wide whitespace-nowrap transition ${
              activeTab === 'analysis'
                ? 'bg-[#1e293b] text-white shadow-xs'
                : 'text-[#64748b] hover:bg-[#f8f7f4] hover:text-[#0f172a]'
            }`}
          >
            <BrainCircuit className="h-4 w-4" />
            <span>Bilimsel Analiz & Hedefler</span>
          </button>

          <button
            onClick={() => setActiveTab('schedule')}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wide whitespace-nowrap transition ${
              activeTab === 'schedule'
                ? 'bg-[#1e293b] text-white shadow-xs'
                : 'text-[#64748b] hover:bg-[#f8f7f4] hover:text-[#0f172a]'
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span>Haftalık Program</span>
          </button>

          <button
            onClick={() => setActiveTab('exams')}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wide whitespace-nowrap transition ${
              activeTab === 'exams'
                ? 'bg-[#1e293b] text-white shadow-xs'
                : 'text-[#64748b] hover:bg-[#f8f7f4] hover:text-[#0f172a]'
            }`}
          >
            <LineChart className="h-4 w-4" />
            <span>Deneme Analiz Sistemi</span>
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wide whitespace-nowrap transition ${
              activeTab === 'reports'
                ? 'bg-[#1e293b] text-white shadow-xs'
                : 'text-[#64748b] hover:bg-[#f8f7f4] hover:text-[#0f172a]'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>Koçluk & Veli Raporları</span>
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wide whitespace-nowrap transition ${
              activeTab === 'chat'
                ? 'bg-purple-900 text-white shadow-xs'
                : 'text-purple-700 hover:bg-purple-50 hover:text-purple-900'
            }`}
          >
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span>{isStudent ? 'Koçuma Mesaj / AI Koç' : 'AI Koç & Öğrenci Mesajları'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
