import React from 'react';
import { StudentProfile, DiagnosticAnalysis, GoalPlan } from '../types';
import {
  Brain,
  CheckCircle2,
  XCircle,
  Target,
  Clock,
  Sparkles,
  Zap,
  TrendingUp,
  BookOpen,
  Award,
  CalendarDays,
  ShieldCheck,
} from 'lucide-react';

interface AnalysisTabProps {
  profile: StudentProfile;
  analysis: DiagnosticAnalysis;
  goalPlan: GoalPlan;
  onReRunAnalysis: () => Promise<void>;
  isAnalyzing: boolean;
}

export const AnalysisTab: React.FC<AnalysisTabProps> = ({
  profile,
  analysis,
  goalPlan,
  onReRunAnalysis,
  isAnalyzing,
}) => {
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Brain className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl font-extrabold text-slate-900">Bilimsel Analiz & Nöro-Eğitim Teşhisi</h2>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
              {profile.grade} Seviyesi
            </span>
          </div>
          <p className="text-xs text-slate-600">
            {profile.grade} müfredatına ve sınav hedeflerine tam uyumlu akademim teşhis, bilişsel profil ve 3-6-12 aylık SMART hedefler
          </p>
        </div>

        <button
          onClick={onReRunAnalysis}
          disabled={isAnalyzing}
          className="inline-flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-lg transition shadow-sm disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4 text-amber-400" />
          <span>{isAnalyzing ? 'Analiz Yenileniyor...' : 'AI Sınıf Seviyesine Göre Analizi Yenile'}</span>
        </button>
      </div>

      {/* Grid: Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths Card */}
        <div className="bg-white p-6 rounded-xl border border-emerald-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 border-b border-emerald-100 pb-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
              En Güçlü Yönleri ve Bilişsel Avantajları
            </h3>
          </div>

          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-800">
            {(analysis?.strengths || []).map((item, idx) => (
              <li key={idx} className="flex items-start space-x-2 bg-emerald-50/60 p-2.5 rounded-lg border border-emerald-100">
                <span className="text-emerald-600 font-bold">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses Card */}
        <div className="bg-white p-6 rounded-xl border border-rose-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 border-b border-rose-100 pb-3">
            <XCircle className="h-5 w-5 text-rose-600" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
              Geliştirilmesi Gereken Zayıf Yönler & Riskler
            </h3>
          </div>

          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-800">
            {(analysis?.weaknesses || []).map((item, idx) => (
              <li key={idx} className="flex items-start space-x-2 bg-rose-50/60 p-2.5 rounded-lg border border-rose-100">
                <span className="text-rose-600 font-bold">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* SMART Goals Plan Section (3, 6, 12 Months) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="border-b pb-4 border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center space-x-2">
              <Target className="h-5 w-5 text-blue-600" />
              <span>3, 6 ve 12 Aylık SMART Hedef Planı</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Spesifik, Ölçülebilir, Ulaşılabilir, İlgili ve Zamana Bağlı Stratejik Yol Haritası
            </p>
          </div>
          <span className="text-xs font-bold bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-200">
            Hedef: {profile?.targetNet || 0} Net
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 3 Months Plan */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-blue-700 uppercase tracking-wider bg-blue-100 px-2.5 py-1 rounded">
                  3 AYLIK HEDEF
                </span>
                <span className="text-sm font-black text-slate-800">
                  {goalPlan?.threeMonth?.targetNet ?? profile?.targetNet ?? 0} Net
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900 leading-snug">
                {goalPlan?.threeMonth?.title || 'Temel Konu Bütünlüğü ve Alışkanlık Kazanımı'}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {goalPlan?.threeMonth?.description || 'İlk 3 ayda eksik kalan temel konular tamamlanacak.'}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2">
              <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide block">
                Aksiyon Adımları:
              </span>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {(goalPlan?.threeMonth?.actionSteps || ['Haftalık 1 deneme çözümü', 'Günlük soru hedefi']).map((step, idx) => (
                  <li key={idx} className="flex items-start space-x-1.5">
                    <span className="text-blue-600 font-bold">•</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 6 Months Plan */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-indigo-700 uppercase tracking-wider bg-indigo-100 px-2.5 py-1 rounded">
                  6 AYLIK HEDEF
                </span>
                <span className="text-sm font-black text-slate-800">
                  {goalPlan?.sixMonth?.targetNet ?? profile?.targetNet ?? 0} Net
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900 leading-snug">
                {goalPlan?.sixMonth?.title || 'Hız Kazanımı ve Branş Denemeleri'}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {goalPlan?.sixMonth?.description || 'Hız ve net artışı odaklı seri branş denemeleri.'}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2">
              <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide block">
                Aksiyon Adımları:
              </span>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {(goalPlan?.sixMonth?.actionSteps || ['Seri branş denemeleri', 'Yanlış analizi defteri']).map((step, idx) => (
                  <li key={idx} className="flex items-start space-x-1.5">
                    <span className="text-indigo-600 font-bold">•</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 12 Months Plan */}
          <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 space-y-3 flex flex-col justify-between shadow-md">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-amber-300 uppercase tracking-wider bg-amber-400/20 px-2.5 py-1 rounded border border-amber-400/30">
                  12 AYLIK ZİRVE HEDEFİ
                </span>
                <span className="text-sm font-black text-emerald-400">
                  {goalPlan?.twelveMonth?.targetNet ?? profile?.targetNet ?? 0} Net
                </span>
              </div>
              <h4 className="text-sm font-bold text-white leading-snug">
                {goalPlan?.twelveMonth?.title || 'Zirve Performans ve Sınav Derecesi'}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {goalPlan?.twelveMonth?.description || 'Büyük sınav öncesi tam simülasyon ve derece neti.'}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800 space-y-2">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wide block">
                Zirve Performans Adımları:
              </span>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {(goalPlan?.twelveMonth?.actionSteps || ['Genel deneme simülasyonları', 'Tam sınav stratejisi']).map((step, idx) => (
                  <li key={idx} className="flex items-start space-x-1.5">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Scientific Framework Explanations */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2 border-b pb-3 border-slate-100">
          <BookOpen className="h-5 w-5 text-blue-600" />
          <span>Eğitim Bilimcilerinin Öğrenciye Özel Önerileri</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
            <span className="font-bold text-slate-900 text-xs block uppercase text-blue-700">
              Cal Newport - Deep Work (Pürdikkat Çalışma)
            </span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Masa başında telefon, sosyal medya ve kesintiler olmadan yapılan 45-60 dakikalık odaklanmış seanslar, yüzeysel 3 saatlik çalışmaya kıyasla beyinde 4 kat daha güçlü miyelin tabakası (kalıcı hafıza) oluşturur.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
            <span className="font-bold text-slate-900 text-xs block uppercase text-emerald-700">
              James Clear - Atomik Alışkanlıklar & İdentite
            </span>
            <p className="text-slate-700 leading-relaxed text-xs">
              "Günde 300 soru çözeceğim" hedefi yerine "Ben her gün saat 16:30'da masaya oturan bir adayım" kimliğini benimsemek, alışkanlığın sürdürülebilirliğini %80 artırır.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
            <span className="font-bold text-slate-900 text-xs block uppercase text-amber-700">
              Andrew Huberman - Dopamin & Uyku Hijyeni
            </span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Sabah ilk 30 dakika içinde 10 dakika doğal gün ışığı almak ve akşam yatmadan 1 saat önce mavi ışığı kesmek, öğrenilen bilgilerin derin uykuda (REM/NREM) uzun süreli hafızaya aktarılmasını sağlar.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
            <span className="font-bold text-slate-900 text-xs block uppercase text-purple-700">
              Barbara Oakley - Odaklanmış & Dağınık Zihin
            </span>
            <p className="text-slate-700 leading-relaxed text-xs">
              Zor bir geometri veya matematik sorusunda tıkanıldığında 10 dakika yürüyüş yapmak veya dinlenmek (Dağınık mod), beynin bilinçaltında çözümü üretmesine yardımcı olur.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
