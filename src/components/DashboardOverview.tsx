import React from 'react';
import { StudentProfile, DiagnosticAnalysis, CoachingReport } from '../types';
import {
  ShieldAlert,
  TrendingUp,
  Award,
  Clock,
  Target,
  Brain,
  Zap,
  CheckSquare,
  Sparkles,
  BookOpen,
  ArrowUpRight,
  Flame,
  AlertTriangle,
} from 'lucide-react';

interface DashboardOverviewProps {
  profile: StudentProfile;
  analysis: DiagnosticAnalysis;
  latestReport?: CoachingReport;
  onNavigateToTab: (tab: 'overview' | 'analysis' | 'schedule' | 'exams' | 'reports' | 'chat') => void;
  onToggleCheckitem: (itemIndex: number) => void;
  completedChecklistIndices: number[];
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  profile,
  analysis,
  latestReport,
  onNavigateToTab,
  onToggleCheckitem,
  completedChecklistIndices,
}) => {
  const currentNet = profile.lastExamNets.totalNet;
  const targetNet = profile.targetNet;
  const netProgressPercent = Math.min(100, Math.round((currentNet / targetNet) * 100));

  // Risk Score Color & Label
  const getRiskBadge = (score: number) => {
    if (score < 35) {
      return { label: 'Düşük Risk (Güvenli Alan)', bg: 'bg-emerald-500/10 text-emerald-700 border-emerald-300' };
    } else if (score < 65) {
      return { label: 'Orta Risk (Kontrol Edilebilir)', bg: 'bg-amber-500/10 text-amber-700 border-amber-300' };
    } else {
      return { label: 'Yüksek Risk (Acil Müdahale)', bg: 'bg-rose-500/10 text-rose-700 border-rose-300' };
    }
  };

  const riskBadge = getRiskBadge(analysis.academicRiskScore);

  const checklistItems = latestReport?.nextMeetingChecklist || [
    'Geometri Yanlış Defteri haftalık incelemesi',
    'Telefon günlük kullanım süresinin 2 saat altına indirilmesi',
    'TYT Denemesi sonrası kural ihlali ve süre analizi',
    'Sabah 07:00 kalkış ritminin sürdürülmesi',
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Student Profile summary */}
      <div className="bg-[#1e293b] text-white rounded-2xl p-6 sm:p-8 shadow-md border border-[#0f172a] relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
          <Brain className="w-80 h-80 text-slate-300" />
        </div>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Column 1: Info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center space-x-3 flex-wrap gap-y-2">
              <span className="bg-white text-[#1e293b] text-[10px] font-extrabold px-3 py-1 rounded uppercase tracking-wider">
                {profile.grade}
              </span>
              <span className="text-slate-300 text-xs font-semibold">{profile.school} • {profile.city}</span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${riskBadge.bg}`}>
                {riskBadge.label}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white uppercase">
              {profile.fullName}
            </h2>

            <div className="flex items-center space-x-6 text-xs text-slate-300 pt-1 flex-wrap gap-y-2">
              <div className="flex items-center space-x-1.5">
                <Target className="h-4 w-4 text-amber-400" />
                <span>Hedef: <strong className="text-white font-bold">{profile.targetSchool}</strong> ({profile.targetMajor})</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Clock className="h-4 w-4 text-blue-400" />
                <span>Haftalık Çalışma: <strong className="text-white font-bold">{profile.weeklyStudyHours} Saat</strong></span>
              </div>
              <div className="flex items-center space-x-1.5 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
                <Clock className="h-3.5 w-3.5 text-emerald-400" />
                <span>Son Görüşme: <strong className="text-emerald-300 font-bold">{profile.lastMeetingDate || 'Kayıtlı Değil'}</strong></span>
              </div>
              <div className="flex items-center space-x-1.5 bg-amber-500/20 px-2.5 py-1 rounded-lg border border-amber-500/30">
                <Clock className="h-3.5 w-3.5 text-amber-300" />
                <span>Sonraki Görüşme: <strong className="text-amber-200 font-bold">{profile.nextMeetingDate || 'Planlanmadı'}</strong></span>
              </div>
            </div>
          </div>

          {/* Column 2: Net Gauge Progress */}
          <div className="bg-[#0f172a] p-5 rounded-xl border border-slate-700/80 flex flex-col justify-between space-y-3 shadow-inner">
            <div className="flex justify-between items-center text-[10px] uppercase tracking-wider text-slate-400 font-bold">
              <span>Net İlerleme Durumu</span>
              <span className="text-emerald-400 font-extrabold">% {netProgressPercent}</span>
            </div>

            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-3xl font-black text-white">{currentNet}</span>
                <span className="text-xs text-slate-400 ml-1">Mevcut Net</span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-amber-400">{targetNet}</span>
                <span className="text-xs text-slate-400 ml-1">Hedef Net</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${netProgressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Metric Cards Row (Editorial Style) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <div className="bg-white p-5 rounded-xl border border-[#e5e1d8] shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold text-[#64748b] tracking-wider">Akademik Risk</span>
            <ShieldAlert className="h-4 w-4 text-rose-500" />
          </div>
          <div className="text-2xl font-black text-[#0f172a] mt-1">{analysis.academicRiskScore} <span className="text-xs font-normal text-slate-400">/ 100</span></div>
          <span className="text-[10px] text-[#64748b] mt-2 font-medium">Sınav ve Zaman Riski</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-[#e5e1d8] shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold text-[#64748b] tracking-wider">Başarı Potansiyeli</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-[#0f172a] mt-1">%{analysis.successPotentialPercent}</div>
          <span className="text-[10px] text-[#64748b] mt-2 font-medium">Gelişim Beklentisi</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-[#e5e1d8] shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold text-[#64748b] tracking-wider">Motivasyon</span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-[#0f172a] mt-1">{analysis.motivationScore} <span className="text-xs font-normal text-slate-400">/ 100</span></div>
          <span className="text-[10px] text-[#64748b] mt-2 font-medium">Psikolojik Enerji</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-[#e5e1d8] shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold text-[#64748b] tracking-wider">Disiplin & Rutin</span>
            <Award className="h-4 w-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-[#0f172a] mt-1">{analysis.disciplineScore} <span className="text-xs font-normal text-slate-400">/ 100</span></div>
          <span className="text-[10px] text-[#64748b] mt-2 font-medium">Program Devamlılığı</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-[#e5e1d8] shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold text-[#64748b] tracking-wider">Zaman Yönetimi</span>
            <Clock className="h-4 w-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-[#0f172a] mt-1">{analysis.timeManagementScore} <span className="text-xs font-normal text-slate-400">/ 100</span></div>
          <span className="text-[10px] text-[#64748b] mt-2 font-medium">Telefon & Mola Dengesi</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-[#e5e1d8] shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold text-[#64748b] tracking-wider">Odaklanma</span>
            <Zap className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-[#0f172a] mt-1">{analysis.focusScore} <span className="text-xs font-normal text-slate-400">/ 100</span></div>
          <span className="text-[10px] text-[#64748b] mt-2 font-medium">Deep Work Blokları</span>
        </div>
      </div>

      {/* Middle Section: Summary & Scientific Foundations + Next Meeting Items */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols): Summary Paragraph & Priority Areas */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary Box */}
          <div className="bg-white p-6 rounded-xl border border-[#e5e1d8] shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b pb-3 border-[#f1f5f9]">
              <h3 className="text-xs font-extrabold text-[#0f172a] uppercase tracking-wider flex items-center space-x-2">
                <Brain className="h-4 w-4 text-[#1e293b]" />
                <span>Bilimsel Koçluk Değerlendirme Özeti</span>
              </h3>
              <button
                onClick={() => onNavigateToTab('analysis')}
                className="text-xs text-[#1e293b] font-bold hover:underline flex items-center space-x-1 uppercase tracking-tight"
              >
                <span>Detaylı Analiz</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="text-sm text-[#334155] leading-relaxed italic">
              "{analysis.summaryParagraph}"
            </p>

            <div className="pt-2 flex items-center space-x-2 text-xs">
              <span className="font-bold text-[#64748b] uppercase text-[10px] tracking-wider">Öğrenme Stili:</span>
              <span className="bg-[#f8f7f4] px-3 py-1 rounded border border-[#e5e1d8] text-[#0f172a] font-bold text-xs">
                {analysis.learningStyle}
              </span>
            </div>
          </div>

          {/* Priority Areas & Critical Focus */}
          <div className="bg-white p-6 rounded-xl border border-[#e5e1d8] shadow-2xs space-y-4">
            <h3 className="text-xs font-extrabold text-[#0f172a] uppercase tracking-wider flex items-center space-x-2 border-b pb-3 border-[#f1f5f9]">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <span>İlk Geliştirilmesi Gereken Öncelikli Konu Odakları</span>
            </h3>

            <div className="space-y-2.5">
              {analysis.priorityAreas.map((area, idx) => (
                <div key={idx} className="flex items-start space-x-3 p-3 rounded-lg bg-[#f8f7f4] border border-[#e5e1d8] text-[#1a1a1a] text-xs sm:text-sm">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#1e293b] text-white font-bold flex items-center justify-center text-[10px]">
                    {idx + 1}
                  </span>
                  <span className="pt-0.5 leading-snug font-medium">{area}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Expert Scientific Framework Badges */}
          <div className="bg-[#1e293b] text-white p-6 rounded-xl shadow-md border border-[#0f172a] space-y-3">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Uygulanan Bilimsel Çalışma Ve Davranış Metodolojileri
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="bg-[#0f172a] p-3 rounded-lg border border-slate-800">
                <span className="font-bold text-amber-400 block">Cal Newport</span>
                <span className="text-slate-300 text-[11px]">Deep Work & Pürdikkat Odak</span>
              </div>
              <div className="bg-[#0f172a] p-3 rounded-lg border border-slate-800">
                <span className="font-bold text-emerald-400 block">James Clear</span>
                <span className="text-slate-300 text-[11px]">Atomik Alışkanlıklar & Tetikleyici</span>
              </div>
              <div className="bg-[#0f172a] p-3 rounded-lg border border-slate-800">
                <span className="font-bold text-blue-400 block">Barbara Oakley</span>
                <span className="text-slate-300 text-[11px]">Odaklanmış & Dağınık Zihin</span>
              </div>
              <div className="bg-[#0f172a] p-3 rounded-lg border border-slate-800">
                <span className="font-bold text-rose-400 block">Andrew Huberman</span>
                <span className="text-slate-300 text-[11px]">Dopamin & Nöro-Nefes Hijyeni</span>
              </div>
              <div className="bg-[#0f172a] p-3 rounded-lg border border-slate-800">
                <span className="font-bold text-purple-400 block">Ali Abdaal</span>
                <span className="text-slate-300 text-[11px]">Aktif & Aralıklı Tekrar (Anki)</span>
              </div>
              <div className="bg-[#0f172a] p-3 rounded-lg border border-slate-800">
                <span className="font-bold text-indigo-400 block">Carol Dweck</span>
                <span className="text-slate-300 text-[11px]">Gelişim Odaklı Zihniyet (Growth)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (1 col): Next Meeting Checklist */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-[#e5e1d8] shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b pb-3 border-[#f1f5f9]">
              <h3 className="text-xs font-extrabold text-[#0f172a] uppercase tracking-wider flex items-center space-x-2">
                <CheckSquare className="h-4 w-4 text-[#1e293b]" />
                <span>Sonraki Görüşmede Kontrol Edilecekler</span>
              </h3>
            </div>

            <p className="text-[11px] text-[#64748b]">
              Koçluk kuralı gereğince bir sonraki görüşme saatine kadar tamamlanması gereken kritik takip maddeleri:
            </p>

            <div className="space-y-2.5">
              {checklistItems.map((item, idx) => {
                const isChecked = completedChecklistIndices.includes(idx);
                return (
                  <div
                    key={idx}
                    onClick={() => onToggleCheckitem(idx)}
                    className={`flex items-start space-x-3 p-3 rounded-lg border cursor-pointer transition ${
                      isChecked
                        ? 'bg-[#f8f7f4] border-[#e5e1d8] text-slate-400 line-through'
                        : 'bg-white border-[#e5e1d8] hover:bg-[#f8f7f4] text-[#1a1a1a]'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 mt-0.5 border transition ${
                        isChecked
                          ? 'bg-[#1e293b] border-[#1e293b] text-white'
                          : 'bg-white border-slate-400'
                      }`}
                    >
                      {isChecked && <CheckSquare className="h-3 w-3" />}
                    </div>
                    <span className="text-xs font-semibold leading-snug">{item}</span>
                  </div>
                );
              })}
            </div>

            <div className="pt-2">
              <button
                onClick={() => onNavigateToTab('schedule')}
                className="w-full text-center py-2.5 px-4 bg-[#1e293b] hover:bg-[#0f172a] text-white text-xs font-bold uppercase tracking-wider rounded-lg transition"
              >
                Haftalık Program Akışına Git
              </button>
            </div>
          </div>

          {/* Quick AI Coaching Callout */}
          <div className="bg-[#1e293b] text-white p-6 rounded-xl border border-[#0f172a] shadow-md space-y-3">
            <div className="flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-amber-300" />
              <h4 className="text-xs font-extrabold uppercase tracking-wider">Canlı AI Koçunuza Danışın</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Anlık sınav kaygısı, çalışma stresi, ders geçiş stratejileri veya konu taktikleri için AI Eğitim Koçu ile canlı görüşün.
            </p>
            <button
              onClick={() => onNavigateToTab('chat')}
              className="w-full py-2.5 bg-purple-900 hover:bg-purple-800 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition shadow-xs"
            >
              Koç Sohbetini Başlat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
