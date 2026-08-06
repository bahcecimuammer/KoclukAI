import React, { useState, useEffect } from 'react';
import { StudentProfile } from '../types';
import { X, Check, Loader2, Sparkles, User, Target, BookOpen, Clock, HeartHandshake } from 'lucide-react';

interface IntakeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfile: StudentProfile;
  isNewStudent?: boolean;
  onSubmitProfile: (updatedProfile: StudentProfile, runAIAnalysis: boolean) => Promise<void>;
  isLoading: boolean;
}

export const IntakeFormModal: React.FC<IntakeFormModalProps> = ({
  isOpen,
  onClose,
  currentProfile,
  isNewStudent = false,
  onSubmitProfile,
  isLoading,
}) => {
  const [activeStep, setActiveStep] = useState<number>(1);
  const [formData, setFormData] = useState<StudentProfile>(currentProfile);
  const [netTab, setNetTab] = useState<'lgs' | 'tyt' | 'ayt'>('lgs');

  const calculateTotalNetForTab = (
    tab: 'lgs' | 'tyt' | 'ayt',
    nets: StudentProfile['lastExamNets']
  ) => {
    if (tab === 'lgs') {
      return Number(
        (
          (nets.turkish || 0) +
          (nets.math || 0) +
          (nets.science || 0) +
          (nets.social || 0) +
          (nets.religion || 0) +
          (nets.english || 0)
        ).toFixed(2)
      );
    }
    if (tab === 'ayt') {
      return Number(
        (
          (nets.literature || 0) +
          (nets.math || 0) +
          (nets.physics || 0) +
          (nets.chemistry || 0) +
          (nets.biology || 0) +
          (nets.social || 0) +
          (nets.history || 0) +
          (nets.geography || 0) +
          (nets.philosophy || 0)
        ).toFixed(2)
      );
    }
    // TYT
    return Number(
      (
        (nets.turkish || 0) +
        (nets.math || 0) +
        (nets.science || 0) +
        (nets.social || 0) +
        (nets.english || 0)
      ).toFixed(2)
    );
  };

  useEffect(() => {
    if (isOpen) {
      setFormData(currentProfile);
      setActiveStep(1);
      const initialTab =
        currentProfile.grade?.includes('5.') ||
        currentProfile.grade?.includes('6.') ||
        currentProfile.grade?.includes('7.') ||
        currentProfile.grade?.includes('8.')
          ? 'lgs'
          : 'tyt';
      setNetTab(initialTab);

      // Recalculate clean initial totalNet for the active tab
      const recalculatedTotal = calculateTotalNetForTab(initialTab, currentProfile.lastExamNets);
      setFormData((prev) => ({
        ...prev,
        lastExamNets: {
          ...prev.lastExamNets,
          totalNet: recalculatedTotal,
        },
      }));
    }
  }, [isOpen, currentProfile]);

  if (!isOpen) return null;

  const handleChange = (field: keyof StudentProfile, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleTabChange = (newTab: 'lgs' | 'tyt' | 'ayt') => {
    setNetTab(newTab);
    setFormData((prev) => ({
      ...prev,
      lastExamNets: {
        ...prev.lastExamNets,
        totalNet: calculateTotalNetForTab(newTab, prev.lastExamNets),
      },
    }));
  };

  const handleNetChange = (field: keyof StudentProfile['lastExamNets'], value: number) => {
    setFormData((prev) => {
      const updatedNets = { ...prev.lastExamNets, [field]: value };
      const totalNet = calculateTotalNetForTab(netTab, updatedNets);
      return {
        ...prev,
        lastExamNets: {
          ...updatedNets,
          totalNet,
        },
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent, runAI: boolean = true) => {
    e.preventDefault();
    await onSubmitProfile(formData, runAI);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
              {isNewStudent ? 'Yeni Öğrenci Kayıt Formu' : 'Öğrenci Görüşme & Profil Formu'}
            </span>
            <h2 className="text-xl font-bold">
              {isNewStudent
                ? 'Sisteme Yeni Öğrenci Ekle'
                : `Profil Düzenle: ${formData.fullName || currentProfile.fullName}`}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Wizard Steps Navigation */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 flex justify-between text-xs font-medium text-slate-600">
          <button
            onClick={() => setActiveStep(1)}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg transition ${
              activeStep === 1 ? 'bg-blue-600 text-white font-bold' : 'hover:bg-slate-200'
            }`}
          >
            <User className="h-4 w-4" />
            <span>1. Kişisel & Okul</span>
          </button>

          <button
            onClick={() => setActiveStep(2)}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg transition ${
              activeStep === 2 ? 'bg-blue-600 text-white font-bold' : 'hover:bg-slate-200'
            }`}
          >
            <Target className="h-4 w-4" />
            <span>2. Hedefler & Netler</span>
          </button>

          <button
            onClick={() => setActiveStep(3)}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg transition ${
              activeStep === 3 ? 'bg-blue-600 text-white font-bold' : 'hover:bg-slate-200'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>3. Çalışma & Düzen</span>
          </button>

          <button
            onClick={() => setActiveStep(4)}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg transition ${
              activeStep === 4 ? 'bg-blue-600 text-white font-bold' : 'hover:bg-slate-200'
            }`}
          >
            <HeartHandshake className="h-4 w-4" />
            <span>4. Psikolojik & Aile</span>
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={(e) => handleSubmit(e, true)} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* STEP 1: Kişisel & Okul Bilgileri */}
          {activeStep === 1 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500 border-b pb-2">
                Kişisel ve İletişim Bilgileri
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ad Soyad *</label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    placeholder="Örn: Ahmet Yılmaz"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Telefon *</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    placeholder="0532 000 0000"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Sınıf / Düzey *</label>
                  <select
                    value={formData.grade}
                    onChange={(e) => handleChange('grade', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                  >
                    <option value="5. Sınıf (Ortaokul)">5. Sınıf (Ortaokul)</option>
                    <option value="6. Sınıf (Ortaokul)">6. Sınıf (Ortaokul)</option>
                    <option value="7. Sınıf (Ortaokul)">7. Sınıf (Ortaokul)</option>
                    <option value="8. Sınıf (LGS)">8. Sınıf (LGS)</option>
                    <option value="9. Sınıf">9. Sınıf</option>
                    <option value="10. Sınıf">10. Sınıf</option>
                    <option value="11. Sınıf (YKS)">11. Sınıf (YKS)</option>
                    <option value="12. Sınıf (YKS)">12. Sınıf (YKS)</option>
                    <option value="Mezun (YKS)">Mezun Öğrenci (YKS)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Okul Adı</label>
                  <input
                    type="text"
                    value={formData.school}
                    onChange={(e) => handleChange('school', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    placeholder="Örn: Atatürk Anadolu Lisesi"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Şehir</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => handleChange('city', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    placeholder="Örn: İstanbul"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Son Görüşme Tarihi</label>
                  <input
                    type="date"
                    value={formData.lastMeetingDate || ''}
                    onChange={(e) => handleChange('lastMeetingDate', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Sonraki Görüşme Tarihi</label>
                  <input
                    type="date"
                    value={formData.nextMeetingDate || ''}
                    onChange={(e) => handleChange('nextMeetingDate', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Görüşme & Takip Notları</label>
                <textarea
                  rows={2}
                  value={formData.meetingNotes || ''}
                  onChange={(e) => handleChange('meetingNotes', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="Görüşmede konuşulan özel konular, ödevler ve veli istekleri..."
                />
              </div>
            </div>
          )}

          {/* STEP 2: Hedefler ve Son Deneme Netleri */}
          {activeStep === 2 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500 border-b pb-2">
                Hedef Okul, Meslek ve Son Deneme Sonuçları
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hedef Okul / Üniversite *</label>
                  <input
                    type="text"
                    required
                    value={formData.targetSchool}
                    onChange={(e) => handleChange('targetSchool', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    placeholder="Örn: Boğaziçi Üniversitesi / Kabataş Lisesi"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hedef Meslek / Bölüm *</label>
                  <input
                    type="text"
                    required
                    value={formData.targetMajor}
                    onChange={(e) => handleChange('targetMajor', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    placeholder="Örn: Bilgisayar Mühendisliği / Tıp"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hedef Puan</label>
                  <input
                    type="number"
                    value={formData.targetScore}
                    onChange={(e) => handleChange('targetScore', Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    placeholder="Örn: 500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hedef Net (Toplam)</label>
                  <input
                    type="number"
                    value={formData.targetNet}
                    onChange={(e) => handleChange('targetNet', Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    placeholder="Örn: 105"
                  />
                </div>
              </div>

              {/* Deneme Netleri Alt Tablosu */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mt-4 space-y-3">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-200 pb-2">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                    Son Deneme Netleri & Ders Dağılımı
                  </h4>

                  {/* Exam Category Selector */}
                  <div className="flex items-center space-x-1 bg-white p-1 rounded-lg border border-slate-200 text-xs">
                    <button
                      type="button"
                      onClick={() => handleTabChange('lgs')}
                      className={`px-3 py-1 rounded font-bold transition ${
                        netTab === 'lgs' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      LGS (5-8. Sınıf)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTabChange('tyt')}
                      className={`px-3 py-1 rounded font-bold transition ${
                        netTab === 'tyt' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      TYT (Temel Yeterlilik)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTabChange('ayt')}
                      className={`px-3 py-1 rounded font-bold transition ${
                        netTab === 'ayt' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      AYT (Alan Yeterlilik)
                    </button>
                  </div>
                </div>

                {/* LGS TAB */}
                {netTab === 'lgs' && (
                  <div>
                    <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 block mb-2">
                      LGS 6 Temel Ders Netleri (20-10 Soru Dağılımı)
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Türkçe (20S)</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.turkish}
                          onChange={(e) => handleNetChange('turkish', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white focus:ring-1 focus:ring-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Matematik (20S)</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.math}
                          onChange={(e) => handleNetChange('math', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white focus:ring-1 focus:ring-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Fen Bilimleri (20S)</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.science}
                          onChange={(e) => handleNetChange('science', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white focus:ring-1 focus:ring-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">T.C. İnkılap (10S)</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.social}
                          onChange={(e) => handleNetChange('social', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white focus:ring-1 focus:ring-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-amber-800 mb-1">Din Kültürü (10S)</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.religion || 0}
                          onChange={(e) => handleNetChange('religion', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-amber-300 bg-amber-50/50 rounded-md font-bold text-slate-900 focus:ring-1 focus:ring-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-blue-800 mb-1">İngilizce (10S)</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.english || 0}
                          onChange={(e) => handleNetChange('english', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-blue-300 bg-blue-50/50 rounded-md font-bold text-slate-900 focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* TYT TAB */}
                {netTab === 'tyt' && (
                  <div>
                    <span className="text-[11px] font-semibold text-slate-700 bg-slate-200/60 px-2 py-0.5 rounded block mb-2">
                      TYT Dersleri & YDT Yabancı Dil Netleri
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Türkçe (40S)</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.turkish}
                          onChange={(e) => handleNetChange('turkish', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Temel Mat (40S)</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.math}
                          onChange={(e) => handleNetChange('math', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Fen Bilimleri (20S)</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.science}
                          onChange={(e) => handleNetChange('science', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Sosyal Bilgiler (20S)</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.social}
                          onChange={(e) => handleNetChange('social', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Din Kültürü</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.religion || 0}
                          onChange={(e) => handleNetChange('religion', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">YDT / İngilizce</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.english || 0}
                          onChange={(e) => handleNetChange('english', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* AYT TAB */}
                {netTab === 'ayt' && (
                  <div>
                    <span className="text-[11px] font-semibold text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 block mb-2">
                      AYT Branş Dersleri (SAY, SÖZ, EA)
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">AYT Edebiyat</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.literature || 0}
                          onChange={(e) => handleNetChange('literature', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">AYT Fizik</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.physics || 0}
                          onChange={(e) => handleNetChange('physics', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">AYT Kimya</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.chemistry || 0}
                          onChange={(e) => handleNetChange('chemistry', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">AYT Biyoloji</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.biology || 0}
                          onChange={(e) => handleNetChange('biology', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">AYT Tarih</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.history || 0}
                          onChange={(e) => handleNetChange('history', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">AYT Coğrafya</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.geography || 0}
                          onChange={(e) => handleNetChange('geography', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">AYT Felsefe/Din</label>
                        <input
                          type="number"
                          step="0.25"
                          value={formData.lastExamNets.philosophy || 0}
                          onChange={(e) => handleNetChange('philosophy', parseFloat(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-xs">
                  <span className="text-slate-500">
                    Girilen tüm derslerin netlerinin toplamı otomatik güncellenir.
                  </span>
                  <div>
                    <span className="text-slate-600 font-medium">Toplam Son Deneme Neti: </span>
                    <span className="text-base font-black text-blue-700">{formData.lastExamNets.totalNet} Net</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Çalışma ve Alışkanlıklar */}
          {activeStep === 3 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500 border-b pb-2">
                Çalışma Düzeni ve Günlük Alışkanlıklar
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Haftalık Çalışma Süresi (Saat)</label>
                  <input
                    type="number"
                    value={formData.weeklyStudyHours}
                    onChange={(e) => handleChange('weeklyStudyHours', Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    placeholder="Örn: 28"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Dikkat Süresi (Dakika)</label>
                  <input
                    type="number"
                    value={formData.attentionSpanMinutes}
                    onChange={(e) => handleChange('attentionSpanMinutes', Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    placeholder="Örn: 35"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">En Zorlandığı Ders *</label>
                  <input
                    type="text"
                    required
                    value={formData.hardestSubject}
                    onChange={(e) => handleChange('hardestSubject', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    placeholder="Örn: Matematik (Geometri)"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">En Sevdiği Ders</label>
                  <input
                    type="text"
                    value={formData.favoriteSubject}
                    onChange={(e) => handleChange('favoriteSubject', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    placeholder="Örn: Fizik"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Telefon Kullanımı (Günlük Saat)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formData.phoneUsageHours}
                    onChange={(e) => handleChange('phoneUsageHours', parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    placeholder="Örn: 3.5"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Uyku Düzeni</label>
                  <input
                    type="text"
                    value={formData.sleepPattern}
                    onChange={(e) => handleChange('sleepPattern', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    placeholder="Örn: 7 saat, 00:00 - 07:00"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kitap Okuma Alışkanlığı</label>
                  <input
                    type="text"
                    value={formData.readingHabit}
                    onChange={(e) => handleChange('readingHabit', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    placeholder="Örn: Haftada 1 kitap / Paragraf testleri"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hobileri ve Spor</label>
                  <input
                    type="text"
                    value={formData.hobbies}
                    onChange={(e) => handleChange('hobbies', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    placeholder="Örn: Basketbol, Müzik"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Psikolojik ve Aile Desteği */}
          {activeStep === 4 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500 border-b pb-2">
                Psikolojik Durum, Sınav Kaygısı ve Aile Desteği
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Aile Desteği ve Yaklaşımı</label>
                  <input
                    type="text"
                    value={formData.familySupport}
                    onChange={(e) => handleChange('familySupport', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    placeholder="Örn: Yüksek ve ilgili, ancak yüksek beklenti kaygı oluşturuyor"
                  />
                </div>

                {/* Range Sliders */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                      <span>Sınav Kaygısı Düzeyi (1: Düşük, 10: Yoğun Kaygı)</span>
                      <span className="text-blue-700 font-bold">{formData.anxietyLevel} / 10</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={formData.anxietyLevel}
                      onChange={(e) => handleChange('anxietyLevel', Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                      <span>Motivasyon Düzeyi (1: Düşük, 10: Zirve)</span>
                      <span className="text-blue-700 font-bold">{formData.motivationLevel} / 10</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={formData.motivationLevel}
                      onChange={(e) => handleChange('motivationLevel', Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                      <span>Kendine Verdiği Puan (Öz Değerlendirme)</span>
                      <span className="text-blue-700 font-bold">{formData.selfRating} / 10</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={formData.selfRating}
                      onChange={(e) => handleChange('selfRating', Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Modal Footer Controls */}
        <div className="bg-slate-100 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex space-x-2">
            {activeStep > 1 && (
              <button
                type="button"
                onClick={() => setActiveStep((prev) => prev - 1)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Geri
              </button>
            )}
            {activeStep < 4 && (
              <button
                type="button"
                onClick={() => setActiveStep((prev) => prev + 1)}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-800 rounded-lg hover:bg-slate-700"
              >
                İleri
              </button>
            )}
          </div>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={(e) => handleSubmit(e, false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Yalnızca Kaydet
            </button>

            <button
              type="button"
              onClick={(e) => handleSubmit(e, true)}
              disabled={isLoading}
              className="inline-flex items-center space-x-2 px-5 py-2.5 text-xs font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition shadow-sm disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Bilimsel Analiz Yapılıyor...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  <span>Profili Kaydet & Otomatik Analiz Et</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
