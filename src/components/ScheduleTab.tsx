import React, { useState, useEffect } from 'react';
import { StudentProfile, WeeklySchedule, ScheduleSlot, UserAccount } from '../types';
import {
  Calendar,
  Clock,
  CheckCircle,
  RotateCcw,
  Sparkles,
  Play,
  Pause,
  RotateCcw as ResetIcon,
  BookOpen,
  X,
  PlusCircle,
  Lock,
} from 'lucide-react';

interface ScheduleTabProps {
  profile: StudentProfile;
  schedule: WeeklySchedule;
  currentUser: UserAccount;
  onUpdateSchedule: (updatedSchedule: WeeklySchedule) => void;
  onGenerateAISchedule: (overrideTopics?: string) => Promise<void>;
  isGenerating: boolean;
}

const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

const getGradeTopics = (grade: string) => {
  if (grade.includes('5.') || grade.includes('6.') || grade.includes('7.')) {
    return ['Paragraf Anlam Bilgisi', 'Kesirler & Ondalık', 'Güneş ve Dünya', 'Vücudumuzdaki Sistemler', 'Sosyal Bilgiler', 'Din Kültürü', 'İngilizce Kelimeler'];
  }
  if (grade.includes('8.')) {
    return ['LGS Çarpanlar ve Katlar', 'LGS Üslü & Kareköklü', 'LGS Fiilimsiler & Cümlenin Ögeleri', 'LGS Mevsimler & DNA', 'LGS Basınç & Basit Makineler', 'LGS T.C. İnkılap', 'LGS Din Kültürü', 'LGS İngilizce'];
  }
  if (grade.includes('9.') || grade.includes('10.')) {
    return ['Fonksiyonlar & Polinomlar', 'Kümeler & Mantık', 'Fizik Madde ve Hareket', 'Kimya Atom & Periyodik Sistem', 'Biyoloji Hücre', 'Edebiyat Şiir Bilgisi'];
  }
  if (grade.includes('11.')) {
    return ['11. Sınıf Trigonometri', '11. Sınıf Analitik Geometri', 'AYT Fizik Vektörler & Kuvvet', 'AYT Kimya Modern Atom', 'AYT Biyoloji Sistemler', 'TYT Genel Tekrar'];
  }
  return ['TYT Paragraf & Problem Rutini', 'AYT Limit - Türev - İntegral', 'AYT Organik Kimya', 'AYT Modern Fizik', 'AYT Bitki Biyolojisi', 'AYT Edebiyat', 'TYT/AYT Genel Deneme'];
};

export const ScheduleTab: React.FC<ScheduleTabProps> = ({
  profile,
  schedule,
  currentUser,
  onUpdateSchedule,
  onGenerateAISchedule,
  isGenerating,
}) => {
  const [selectedDayFilter, setSelectedDayFilter] = useState<string>('Hepsi');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [customFocusInput, setCustomFocusInput] = useState<string>('');

  const canModifyStructure = currentUser.role === 'admin' || currentUser.role === 'coach';

  const gradeTopics = getGradeTopics(profile.grade);

  const handleChipClick = (topic: string) => {
    if (customFocusInput.includes(topic)) return;
    setCustomFocusInput((prev) => (prev ? `${prev}, ${topic}` : topic));
  };

  // New Slot Form State
  const [newDay, setNewDay] = useState<ScheduleSlot['day']>('Pazartesi');
  const [newTime, setNewTime] = useState<string>('16:30 - 17:15');
  const [newSubject, setNewSubject] = useState<string>('Matematik');
  const [newTopic, setNewTopic] = useState<string>('');
  const [newTechnique, setNewTechnique] = useState<ScheduleSlot['technique']>('Pomodoro');

  // Pomodoro Timer State
  const [pomodoroMinutes, setPomodoroMinutes] = useState<number>(25);
  const [pomodoroSeconds, setPomodoroSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [timerMode, setTimerMode] = useState<'study' | 'break'>('study');

  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        if (pomodoroSeconds > 0) {
          setPomodoroSeconds((prev) => prev - 1);
        } else if (pomodoroMinutes > 0) {
          setPomodoroMinutes((prev) => prev - 1);
          setPomodoroSeconds(59);
        } else {
          // Timer finished
          setIsTimerRunning(false);
          if (timerMode === 'study') {
            alert('Tebrikler! Pomodoro seansı tamamlandı. Şimdi 5 dakikalık mola zamanı.');
            setTimerMode('break');
            setPomodoroMinutes(5);
            setPomodoroSeconds(0);
          } else {
            alert('Mola bitti! Yeni seansa hazırsınız.');
            setTimerMode('study');
            setPomodoroMinutes(25);
            setPomodoroSeconds(0);
          }
        }
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, pomodoroMinutes, pomodoroSeconds, timerMode]);

  const toggleSlotCompletion = (slotId: string) => {
    const updatedSlots = schedule.slots.map((s) => {
      if (s.id === slotId) {
        return { ...s, isCompleted: !s.isCompleted };
      }
      return s;
    });
    onUpdateSchedule({ ...schedule, slots: updatedSlots });
  };

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim()) return;

    const newSlotItem: ScheduleSlot = {
      id: Date.now().toString(),
      day: newDay,
      timeSlot: newTime,
      subject: newSubject,
      topic: newTopic,
      technique: newTechnique,
      isCompleted: false,
    };

    onUpdateSchedule({
      ...schedule,
      slots: [...schedule.slots, newSlotItem],
    });

    setNewTopic('');
    setIsAddModalOpen(false);
  };

  const filteredSlots =
    selectedDayFilter === 'Hepsi'
      ? schedule.slots
      : schedule.slots.filter((s) => s.day === selectedDayFilter);

  const completedCount = schedule.slots.filter((s) => s.isCompleted).length;
  const totalCount = schedule.slots.length;
  const completionPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const getTechniqueBadge = (tech: ScheduleSlot['technique']) => {
    switch (tech) {
      case 'Pomodoro':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Aktif Tekrar':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Aralıklı Tekrar':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Feynman':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Deneme':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'Yanlış Analizi':
        return 'bg-indigo-50 text-indigo-800 border-indigo-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Control Controls */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Calendar className="h-6 w-6 text-blue-600" />
              <h2 className="text-xl font-extrabold text-slate-900">Haftalık Bilimsel Ders Programı</h2>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                {profile.grade} Müfredatı
              </span>
            </div>
            <p className="text-xs text-slate-600">
              {profile.grade} seviyesine tam uyarlanmış, tekrarlar, deneme günleri ve mola süreleriyle optimize edilmiş koçluk programı
            </p>
          </div>

          <div className="flex items-center space-x-3 w-full lg:w-auto">
            {canModifyStructure ? (
              <>
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="inline-flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3.5 py-2.5 rounded-lg border border-slate-300 transition"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Yeni Slot Ekle</span>
                </button>

                <button
                  onClick={() => onGenerateAISchedule(customFocusInput.trim() || undefined)}
                  disabled={isGenerating}
                  className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2.5 rounded-lg transition shadow-sm disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  <span>{isGenerating ? 'Program Hazırlanıyor...' : 'AI Sınıf Seviyesine Göre Program Oluştur'}</span>
                </button>
              </>
            ) : (
              <div className="text-xs bg-emerald-50 text-emerald-800 px-3 py-2 rounded-lg border border-emerald-200 font-semibold flex items-center space-x-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Haftalık hedeflerinizi tamamlandığında üzerine tıklayarak işaretleyin.</span>
              </div>
            )}
          </div>
        </div>

        {/* Grade-level topic suggestions bar */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800 flex items-center space-x-1">
              <BookOpen className="h-3.5 w-3.5 text-blue-600" />
              <span>{profile.grade} Seviyesi Önerilen Müfredat Konuları (Tıkla & Ekle):</span>
            </span>
            {customFocusInput && (
              <button
                type="button"
                onClick={() => setCustomFocusInput('')}
                className="text-[11px] text-slate-500 hover:text-rose-600 underline text-right"
              >
                Konu Seçimini Temizle
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {gradeTopics.map((topic, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleChipClick(topic)}
                className={`text-xs px-2.5 py-1 rounded-full font-medium transition border ${
                  customFocusInput.includes(topic)
                    ? 'bg-blue-600 text-white border-blue-600 font-bold shadow-xs'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
                }`}
              >
                + {topic}
              </button>
            ))}
          </div>

          <div className="mt-2">
            <input
              type="text"
              value={customFocusInput}
              onChange={(e) => setCustomFocusInput(e.target.value)}
              placeholder={`Özel odaklanılacak konuları yazın (Örn: ${gradeTopics[0]}, ${gradeTopics[1]})...`}
              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Progress & Pomodoro Widget Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Completion Progress */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center text-xs text-slate-600 font-semibold mb-2">
              <span>Haftalık Tamamlanan Ders Seansları</span>
              <span className="text-blue-700 font-bold">{completionPercent}%</span>
            </div>
            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden border border-slate-200">
              <div
                className="bg-blue-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-700 pt-2 border-t border-slate-100">
            <span>Toplam Hedef Soru: <strong className="text-slate-900">{schedule.weeklyTargetQuestions} Soru</strong></span>
            <span>Tamamlanan: <strong className="text-emerald-700">{completedCount} / {totalCount} Seans</strong></span>
          </div>
        </div>

        {/* Pomodoro Timer Bar (Interactive Tool) */}
        <div className="lg:col-span-2 bg-slate-900 text-white p-5 rounded-xl border border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded border border-rose-500/30">
              {timerMode === 'study' ? '25 DK ODAKLANMA (DEEP WORK)' : '5 DK ZİHİNSEL MOLA'}
            </span>
            <h3 className="text-sm font-bold text-slate-200">Pomodoro Zamanlayıcı</h3>
            <p className="text-[11px] text-slate-400">
              Ders seansınızı baslatın, süreniz bittiğinde ara verin.
            </p>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-3xl font-black font-mono tracking-wider text-amber-400 bg-slate-800 px-4 py-1.5 rounded-lg border border-slate-700">
              {String(pomodoroMinutes).padStart(2, '0')}:{String(pomodoroSeconds).padStart(2, '0')}
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                className={`p-2.5 rounded-lg text-white font-bold transition shadow-sm ${
                  isTimerRunning ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'
                }`}
              >
                {isTimerRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </button>

              <button
                onClick={() => {
                  setIsTimerRunning(false);
                  setPomodoroMinutes(timerMode === 'study' ? 25 : 5);
                  setPomodoroSeconds(0);
                }}
                className="p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                title="Sıfırla"
              >
                <ResetIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Day Filter Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedDayFilter('Hepsi')}
          className={`px-3.5 py-1.5 text-xs font-bold rounded-lg whitespace-nowrap transition ${
            selectedDayFilter === 'Hepsi'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          Tüm Günler ({schedule.slots.length})
        </button>

        {DAYS.map((day) => {
          const dayCount = schedule.slots.filter((s) => s.day === day).length;
          return (
            <button
              key={day}
              onClick={() => setSelectedDayFilter(day)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition ${
                selectedDayFilter === day
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {day} ({dayCount})
            </button>
          );
        })}
      </div>

      {/* Slots Table / List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center text-xs font-bold text-slate-700">
          <span>DERS SEANSLARI VE TEKNİKLER ({filteredSlots.length})</span>
          <span className="text-slate-500 font-normal">Tamamlananların üzerine tıklayın</span>
        </div>

        {filteredSlots.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-2">
            <Calendar className="h-10 w-10 text-slate-300 mx-auto" />
            <p className="text-sm font-medium">Bu gün için henüz ders seansı tanımlanmamış.</p>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="text-xs text-blue-600 font-bold hover:underline"
            >
              + Yeni Seans Ekle
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredSlots.map((slot) => {
              const techBadgeClass = getTechniqueBadge(slot.technique);
              return (
                <div
                  key={slot.id}
                  onClick={() => toggleSlotCompletion(slot.id)}
                  className={`p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 cursor-pointer transition hover:bg-slate-50/80 ${
                    slot.isCompleted ? 'bg-slate-50/60 opacity-75' : ''
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <button
                      type="button"
                      className={`w-5 h-5 rounded border mt-0.5 flex items-center justify-center flex-shrink-0 transition ${
                        slot.isCompleted
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white border-slate-300'
                      }`}
                    >
                      {slot.isCompleted && <CheckCircle className="h-3.5 w-3.5" />}
                    </button>

                    <div className="space-y-0.5">
                      <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                        <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {slot.day}
                        </span>
                        <span className="text-xs font-mono text-slate-500 flex items-center space-x-1">
                          <Clock className="h-3 w-3 inline mr-0.5" />
                          {slot.timeSlot}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${techBadgeClass}`}>
                          {slot.technique}
                        </span>
                      </div>

                      <div className="text-sm font-extrabold text-slate-900 flex items-center space-x-2 pt-0.5">
                        <span className={slot.isCompleted ? 'line-through text-slate-500' : ''}>
                          {slot.subject}: {slot.topic}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-slate-400 self-end sm:self-center">
                    {slot.isCompleted ? (
                      <span className="text-emerald-600 font-bold text-xs bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                        Tamamlandı
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">Tamamla</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Slot Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3 border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Yeni Ders Seansı Ekle</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddSlot} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Gün</label>
                <select
                  value={newDay}
                  onChange={(e) => setNewDay(e.target.value as any)}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Saat Aralığı</label>
                <input
                  type="text"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                  placeholder="16:30 - 17:15"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Ders</label>
                <input
                  type="text"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                  placeholder="Matematik, Fizik, Geometri..."
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Konu / Etkinlik *</label>
                <input
                  type="text"
                  required
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                  placeholder="Örn: Üçgende Açılar Soru Çözümü"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Metod / Çalışma Tekniği</label>
                <select
                  value={newTechnique}
                  onChange={(e) => setNewTechnique(e.target.value as any)}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Pomodoro">Pomodoro (45+15 veya 25+5)</option>
                  <option value="Aktif Tekrar">Aktif Tekrar (Active Recall)</option>
                  <option value="Aralıklı Tekrar">Aralıklı Tekrar (Spaced Repetition)</option>
                  <option value="Feynman">Feynman Tekniği (Konu Anlatımı)</option>
                  <option value="Soru Çözümü">Soru Çözümü</option>
                  <option value="Deneme">Deneme Sınavı</option>
                  <option value="Yanlış Analizi">Yanlış Analizi (Yanlış Defteri)</option>
                  <option value="Mola">Mola & Dinlenme</option>
                  <option value="Okuma & Spor">Kitap Okuma & Spor</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border rounded-lg text-slate-600 hover:bg-slate-50"
                >
                  İptal
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg">
                  Seansı Ekle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
