import React, { useState } from 'react';
import { StudentProfile } from '../types';
import { X, Search, UserPlus, Check, UserCheck, Calendar, GraduationCap, Trash2, Edit3, Target, ArrowRight } from 'lucide-react';

interface StudentRosterModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: StudentProfile[];
  activeStudentId: string;
  onSelectStudent: (student: StudentProfile) => void;
  onOpenAddNew: () => void;
  onDeleteStudent: (id: string) => void;
}

export const StudentRosterModal: React.FC<StudentRosterModalProps> = ({
  isOpen,
  onClose,
  students,
  activeStudentId,
  onSelectStudent,
  onOpenAddNew,
  onDeleteStudent,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [gradeFilter, setGradeFilter] = useState<string>('all');

  if (!isOpen) return null;

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.school.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.city.toLowerCase().includes(searchQuery.toLowerCase());

    if (gradeFilter === 'all') return matchesSearch;
    if (gradeFilter === 'ortaokul') {
      return (
        matchesSearch &&
        (s.grade.includes('5.') ||
          s.grade.includes('6.') ||
          s.grade.includes('7.') ||
          s.grade.includes('8.'))
      );
    }
    if (gradeFilter === 'lise') {
      return (
        matchesSearch &&
        (s.grade.includes('9.') ||
          s.grade.includes('10.') ||
          s.grade.includes('11.') ||
          s.grade.includes('12.'))
      );
    }
    if (gradeFilter === 'mezun') {
      return matchesSearch && s.grade.toLowerCase().includes('mezun');
    }
    return matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white text-[#1a1a1a] rounded-2xl shadow-2xl border border-[#e5e1d8] w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#1e293b] text-white px-6 py-4 flex items-center justify-between border-b border-[#0f172a]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-amber-400 font-bold border border-slate-700">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                Öğrenci Portföy Yönetimi
              </span>
              <h2 className="text-lg sm:text-xl font-black uppercase text-white tracking-tight">
                Kayıtlı Öğrenciler Listesi ({students.length})
              </h2>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                onClose();
                onOpenAddNew();
              }}
              className="inline-flex items-center space-x-1.5 text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold px-3.5 py-2 rounded-lg transition shadow-xs"
            >
              <UserPlus className="h-4 w-4" />
              <span className="hidden sm:inline">Yeni Öğrenci Ekle</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="p-4 bg-[#f8f7f4] border-b border-[#e5e1d8] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Öğrenci adı, okul veya şehir ile ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-[#e5e1d8] rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-800 font-medium"
            />
          </div>

          {/* Grade Level Tabs */}
          <div className="flex items-center space-x-1 bg-white p-1 rounded-xl border border-[#e5e1d8] overflow-x-auto text-xs">
            <button
              onClick={() => setGradeFilter('all')}
              className={`px-3 py-1 rounded-lg font-bold transition whitespace-nowrap ${
                gradeFilter === 'all'
                  ? 'bg-[#1e293b] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Tümü ({students.length})
            </button>
            <button
              onClick={() => setGradeFilter('ortaokul')}
              className={`px-3 py-1 rounded-lg font-bold transition whitespace-nowrap ${
                gradeFilter === 'ortaokul'
                  ? 'bg-[#1e293b] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Ortaokul (5-8)
            </button>
            <button
              onClick={() => setGradeFilter('lise')}
              className={`px-3 py-1 rounded-lg font-bold transition whitespace-nowrap ${
                gradeFilter === 'lise'
                  ? 'bg-[#1e293b] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Lise (9-12)
            </button>
            <button
              onClick={() => setGradeFilter('mezun')}
              className={`px-3 py-1 rounded-lg font-bold transition whitespace-nowrap ${
                gradeFilter === 'mezun'
                  ? 'bg-[#1e293b] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Mezun
            </button>
          </div>
        </div>

        {/* Student Cards Roster */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
          {filteredStudents.length > 0 ? (
            filteredStudents.map((st) => {
              const isActive = st.id === activeStudentId;
              return (
                <div
                  key={st.id}
                  className={`p-4 rounded-xl border transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                    isActive
                      ? 'bg-amber-50/70 border-amber-400 shadow-xs'
                      : 'bg-white border-[#e5e1d8] hover:border-slate-400'
                  }`}
                >
                  {/* Left: Avatar & Personal Info */}
                  <div className="flex items-start space-x-3.5 flex-1">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm uppercase shadow-xs flex-shrink-0 ${
                      isActive ? 'bg-[#1e293b] text-amber-400' : 'bg-[#f8f7f4] text-[#1e293b] border border-[#e5e1d8]'
                    }`}>
                      {st.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                        <h3 className="font-extrabold text-[#0f172a] text-sm sm:text-base">
                          {st.fullName}
                        </h3>
                        <span className="text-[10px] bg-[#1e293b] text-white font-bold px-2.5 py-0.5 rounded uppercase tracking-wider">
                          {st.grade}
                        </span>
                        {isActive && (
                          <span className="text-[10px] bg-amber-400 text-slate-950 font-black px-2 py-0.5 rounded flex items-center space-x-1">
                            <Check className="h-3 w-3" />
                            <span>Aktif Seçili</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-500">
                        {st.school} • {st.city} • <span className="font-semibold text-slate-700">{st.phone}</span>
                      </p>

                      <div className="flex items-center space-x-4 text-xs text-slate-600 pt-1 flex-wrap gap-y-1">
                        <div className="flex items-center space-x-1">
                          <Target className="h-3.5 w-3.5 text-amber-600" />
                          <span>Hedef: <strong className="text-slate-800">{st.targetSchool}</strong> ({st.targetMajor})</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span className="text-[11px] font-bold text-emerald-700">
                            Net: {st.lastExamNets.totalNet} / {st.targetNet}
                          </span>
                        </div>
                      </div>

                      {/* Meeting Dates */}
                      <div className="flex items-center space-x-4 text-[11px] text-slate-500 pt-1">
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-3 w-3 text-slate-400" />
                          <span>Son Görüşme: <strong className="text-slate-700">{st.lastMeetingDate || 'Kayıtlı Değil'}</strong></span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-3 w-3 text-blue-600" />
                          <span>Sonraki Görüşme: <strong className="text-blue-700 font-bold">{st.nextMeetingDate || 'Planlanmadı'}</strong></span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center space-x-2 w-full md:w-auto justify-end pt-2 md:pt-0 border-t md:border-t-0 border-[#f1f5f9]">
                    {!isActive ? (
                      <button
                        onClick={() => {
                          onSelectStudent(st);
                          onClose();
                        }}
                        className="inline-flex items-center space-x-1 text-xs bg-[#1e293b] hover:bg-[#0f172a] text-white font-bold px-3.5 py-2 rounded-lg transition shadow-2xs"
                      >
                        <UserCheck className="h-3.5 w-3.5 text-amber-400" />
                        <span>Profili Yükle</span>
                      </button>
                    ) : (
                      <span className="text-xs text-emerald-700 font-extrabold px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg">
                        Şu An Görüntüleniyor
                      </span>
                    )}

                    {students.length > 1 && (
                      <button
                        onClick={() => onDeleteStudent(st.id)}
                        className="p-2 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg transition border border-transparent hover:border-rose-200"
                        title="Öğrenciyi Sil"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-12 text-center text-slate-500 bg-white rounded-xl border border-[#e5e1d8]">
              Aramanıza veya filtreye uygun kayıtlı öğrenci bulunamadı.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-[#f8f7f4] border-t border-[#e5e1d8] px-6 py-3.5 flex items-center justify-between text-xs text-slate-500">
          <span>Toplam {students.length} öğrenci kaydı bulunuyor.</span>
          <button
            onClick={onClose}
            className="px-4 py-2 font-bold text-[#0f172a] bg-white border border-[#e5e1d8] rounded-lg hover:bg-slate-100"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
