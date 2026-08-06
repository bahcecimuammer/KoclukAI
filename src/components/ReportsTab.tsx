import React, { useState } from 'react';
import { StudentProfile, CoachingReport, UserAccount } from '../types';
import {
  FileText,
  Printer,
  Copy,
  Sparkles,
  Users,
  CheckSquare,
  Calendar,
  AlertCircle,
  TrendingUp,
  Lock,
} from 'lucide-react';

interface ReportsTabProps {
  profile: StudentProfile;
  reports: CoachingReport[];
  currentUser?: UserAccount;
  onGenerateReport: (reportType: 'weekly' | 'monthly' | 'parent') => Promise<void>;
  isGenerating: boolean;
}

export const ReportsTab: React.FC<ReportsTabProps> = ({
  profile,
  reports,
  currentUser,
  onGenerateReport,
  isGenerating,
}) => {
  const [selectedReportType, setSelectedReportType] = useState<'weekly' | 'monthly' | 'parent'>('weekly');
  const [copied, setCopied] = useState<boolean>(false);

  const canGenerate = !currentUser || currentUser.role === 'admin' || currentUser.role === 'coach';

  const activeReport = reports.find((r) => r.type === selectedReportType) || reports[0];

  const handleCopyText = () => {
    if (!activeReport) return;
    const reportText = `
EĞİTİM KOÇLUĞU RAPORU (${selectedReportType.toUpperCase()})
Öğrenci: ${profile.fullName} (${profile.grade})
Tarih: ${activeReport.date}

1. ÖĞRENCİ ÖZETİ:
${activeReport.studentSummary}

2. BU HAFTA / DÖNEMDE YAPILANLAR:
${activeReport.completedTasks.map((t) => `- ${t}`).join('\n')}

3. TESPİT EDİLEN EKSİKLER:
${activeReport.deficiencies.map((t) => `- ${t}`).join('\n')}

4. GELİŞMELER VE KAZANIMLAR:
${activeReport.improvements.map((t) => `- ${t}`).join('\n')}

5. RİSKLER VE AKADEMİK TEHDİTLER:
${activeReport.risks.map((t) => `- ${t}`).join('\n')}

6. ÖĞRENCİYE ÖNERİLER:
${activeReport.studentAdvice.map((t) => `- ${t}`).join('\n')}

7. VELİYE ÖNERİLER:
${activeReport.parentAdvice.map((t) => `- ${t}`).join('\n')}

8. GELECEK DÖNEM HEDEFLERİ:
${activeReport.nextPeriodGoals.map((t) => `- ${t}`).join('\n')}

Sonraki görüşmede kontrol edilecek maddeler:
${activeReport.nextMeetingChecklist.map((t) => `[ ] ${t}`).join('\n')}
`;

    navigator.clipboard.writeText(reportText.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 print:m-0 print:p-0">
      {/* Header Controls (Hidden during print) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 print:hidden">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <FileText className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl font-extrabold text-slate-900">Koçluk ve Veli Görüşme Raporları</h2>
          </div>
          <p className="text-xs text-slate-600">
            Profesyonel biçimlendirilmiş, emojiden arındırılmış, veri odaklı resmi rapor çıktıları
          </p>
        </div>

        <div className="flex items-center space-x-2 flex-wrap gap-2">
          <button
            onClick={handleCopyText}
            className="inline-flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3.5 py-2.5 rounded-lg border border-slate-300 transition"
          >
            <Copy className="h-4 w-4" />
            <span>{copied ? 'Kopyalandı!' : 'Metni Kopyala'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="inline-flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3.5 py-2.5 rounded-lg border border-slate-300 transition"
          >
            <Printer className="h-4 w-4" />
            <span>Yazdır / PDF İndir</span>
          </button>

          {canGenerate && (
            <button
              onClick={() => onGenerateReport(selectedReportType)}
              disabled={isGenerating}
              className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2.5 rounded-lg transition shadow-sm disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>{isGenerating ? 'Rapor Oluşturuluyor...' : 'Yeniden AI Rapor Oluştur'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Report Type Filter Buttons (Hidden in print) */}
      <div className="flex space-x-2 print:hidden">
        <button
          onClick={() => setSelectedReportType('weekly')}
          className={`px-4 py-2 text-xs font-bold rounded-xl border transition ${
            selectedReportType === 'weekly'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          Haftalık Koçluk Raporu
        </button>

        <button
          onClick={() => setSelectedReportType('parent')}
          className={`px-4 py-2 text-xs font-bold rounded-xl border transition ${
            selectedReportType === 'parent'
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          Veli Bilgilendirme Raporu
        </button>

        <button
          onClick={() => setSelectedReportType('monthly')}
          className={`px-4 py-2 text-xs font-bold rounded-xl border transition ${
            selectedReportType === 'monthly'
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          Aylık Genel Gelişim Raporu
        </button>
      </div>

      {/* Printable Report Document Body */}
      {activeReport ? (
        <div className="bg-white text-slate-900 p-8 rounded-2xl border border-slate-300 shadow-md space-y-6 print:border-none print:shadow-none print:p-0">
          {/* Document Title Header */}
          <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-blue-700">
                EĞİTİM KOÇLUĞU AKADEMİK DEĞERLENDİRME DOKÜMANI
              </span>
              <h2 className="text-2xl font-black uppercase mt-1">
                {selectedReportType === 'parent'
                  ? 'VELİ GÖRÜŞME VE BİLGİLENDİRME RAPORU'
                  : selectedReportType === 'monthly'
                  ? 'AYLIK ÖĞRENCİ GENEL GELİŞİM RAPORU'
                  : 'HAFTALIK KOÇLUK DEĞERLENDİRME RAPORU'}
              </h2>
            </div>
            <div className="text-right text-xs text-slate-600 space-y-0.5">
              <p><strong>Görüşme Tarihi:</strong> {activeReport.date}</p>
              <p><strong>Sonraki Görüşme Tarihi:</strong> <span className="text-blue-700 font-bold">{activeReport.nextMeetingDate || profile.nextMeetingDate || 'Planlanmadı'}</span></p>
              <p><strong>Öğrenci:</strong> {profile.fullName}</p>
              <p><strong>Sınıf:</strong> {profile.grade}</p>
            </div>
          </div>

          {/* Student Overview Table */}
          <div className="border border-slate-300 rounded-lg overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 font-bold text-slate-800 border-b border-slate-300">
                <tr>
                  <th className="p-2.5">Öğrenci Adı</th>
                  <th className="p-2.5">Okul / Şehir</th>
                  <th className="p-2.5">Hedef Üniversite / Okul</th>
                  <th className="p-2.5">Son Net / Hedef Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                <tr>
                  <td className="p-2.5 font-bold">{profile.fullName}</td>
                  <td className="p-2.5">{profile.school} ({profile.city})</td>
                  <td className="p-2.5">{profile.targetSchool} - {profile.targetMajor}</td>
                  <td className="p-2.5 font-bold text-blue-700">
                    {profile.lastExamNets.totalNet} / {profile.targetNet} Net
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Section 1: Executive Summary */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 bg-slate-100 p-2 rounded border border-slate-200">
              1. ÖĞRENCİ AKADEMİK ÖZETİ
            </h3>
            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed pl-2">
              {activeReport.studentSummary}
            </p>
          </div>

          {/* Section 2: Completed Tasks & Improvements (Table) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-slate-300 rounded-lg p-4 space-y-2">
              <h4 className="text-xs font-bold text-slate-900 border-b pb-1 border-slate-200 uppercase">
                BU HAFTA / DÖNEMDE YAPILANLAR
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-800 pl-1">
                {activeReport.completedTasks.map((task, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="font-bold text-slate-900">•</span>
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-slate-300 rounded-lg p-4 space-y-2">
              <h4 className="text-xs font-bold text-slate-900 border-b pb-1 border-slate-200 uppercase">
                GELİŞMELER VE KAZANIMLAR
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-800 pl-1">
                {activeReport.improvements.map((imp, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="font-bold text-slate-900">•</span>
                    <span>{imp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Section 3: Deficiencies & Risks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-slate-300 rounded-lg p-4 space-y-2">
              <h4 className="text-xs font-bold text-slate-900 border-b pb-1 border-slate-200 uppercase">
                TESPİT EDİLEN EKSİKLER
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-800 pl-1">
                {activeReport.deficiencies.map((def, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="font-bold text-slate-900">•</span>
                    <span>{def}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-slate-300 rounded-lg p-4 space-y-2">
              <h4 className="text-xs font-bold text-slate-900 border-b pb-1 border-slate-200 uppercase">
                AKADEMİK RİSKLER VE TEHDİTLER
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-800 pl-1">
                {activeReport.risks.map((risk, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="font-bold text-slate-900">•</span>
                    <span>{risk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Section 4: Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 border border-slate-300 rounded-lg p-4 space-y-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase border-b border-slate-200 pb-1">
                ÖĞRENCİYE ÖNERİLER
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-800">
                {activeReport.studentAdvice.map((adv, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="font-bold text-blue-700">•</span>
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-50 border border-slate-300 rounded-lg p-4 space-y-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase border-b border-slate-200 pb-1">
                VELİYE ÖNERİLER (YAPICI BİLGİLENDİRME)
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-800">
                {activeReport.parentAdvice.map((adv, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="font-bold text-emerald-700">•</span>
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Section 5: Future Goals */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 bg-slate-100 p-2 rounded border border-slate-200">
              GELECEK DÖNEM VE BİR SONRAKİ AY HEDEFLERİ
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-800 pl-2">
              {activeReport.nextPeriodGoals.map((goal, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="font-bold text-slate-900">•</span>
                  <span>{goal}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* SECTION MANDATORY BY USER PROMPT: Sonraki görüşmede kontrol edilecek maddeler */}
          <div className="bg-blue-50/80 border-2 border-blue-600 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide border-b border-blue-200 pb-2">
              Sonraki görüşmede kontrol edilecek maddeler
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-900 font-semibold">
              {activeReport.nextMeetingChecklist.map((item, idx) => (
                <div key={idx} className="flex items-start space-x-2 bg-white p-2.5 rounded border border-blue-200">
                  <span className="text-blue-700 font-bold">[ ]</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Signature Footer */}
          <div className="pt-8 border-t border-slate-300 flex justify-between items-end text-xs text-slate-600">
            <div>
              <p><strong>Uzman Eğitim Koçu:</strong> Türkiye Bilimsel Eğitim Koçluğu Portalı</p>
              <p className="text-[10px] text-slate-400">Veri analizi ve bilimsel metodoloji ile oluşturulmuştur.</p>
            </div>
            <div className="text-right border-t border-slate-400 pt-2 w-48">
              <p className="text-center font-bold">İmza / Onay</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white p-12 text-center text-slate-500 rounded-xl border">
          Henüz rapor oluşturulmadı. Yukarıdaki "Yeniden AI Rapor Oluştur" butonuna basarak rapor üretebilirsiniz.
        </div>
      )}
    </div>
  );
};
