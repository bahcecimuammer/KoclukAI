import React, { useState } from 'react';
import { StudentProfile, MockExam, UserAccount } from '../types';
import {
  LineChart as LineChartIcon,
  Plus,
  TrendingUp,
  TrendingDown,
  Award,
  AlertTriangle,
  BookOpen,
  X,
  Sparkles,
  BarChart2,
  CheckCircle2,
  Trash2,
  Lock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

interface ExamTrackerTabProps {
  profile: StudentProfile;
  exams: MockExam[];
  currentUser?: UserAccount;
  onAddExam: (newExam: MockExam) => void;
  onDeleteExam: (id: string) => void;
}

export const ExamTrackerTab: React.FC<ExamTrackerTabProps> = ({ profile, exams, currentUser, onAddExam, onDeleteExam }) => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [deleteTargetExam, setDeleteTargetExam] = useState<MockExam | null>(null);

  const canAddEditExam = !currentUser || currentUser.role === 'admin' || currentUser.role === 'coach';

  // New Exam Form
  const [title, setTitle] = useState<string>('3D Yayınları TYT Genel Deneme');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [examType, setExamType] = useState<MockExam['examType']>('TYT');
  const [turkishNet, setTurkishNet] = useState<number>(30);
  const [mathNet, setMathNet] = useState<number>(25);
  const [scienceNet, setScienceNet] = useState<number>(15);
  const [socialNet, setSocialNet] = useState<number>(15);
  const [religionNet, setReligionNet] = useState<number>(0);
  const [englishNet, setEnglishNet] = useState<number>(0);
  const [literatureNet, setLiteratureNet] = useState<number>(0);
  const [physicsNet, setPhysicsNet] = useState<number>(0);
  const [chemistryNet, setChemistryNet] = useState<number>(0);
  const [biologyNet, setBiologyNet] = useState<number>(0);
  const [wrongTopics, setWrongTopics] = useState<string>('Geometri Analitik, Fizik Optik');
  const [notes, setNotes] = useState<string>('Süre yönetimi başarılıydı.');

  const computeTotalNet = (
    type: MockExam['examType'],
    tNet: number,
    mNet: number,
    sNet: number,
    socNet: number,
    relNet: number,
    engNet: number,
    litNet: number,
    phyNet: number,
    chemNet: number,
    bioNet: number
  ) => {
    if (type === 'LGS') {
      return Number(((tNet || 0) + (mNet || 0) + (sNet || 0) + (socNet || 0) + (relNet || 0) + (engNet || 0)).toFixed(2));
    }
    if (type === 'AYT') {
      return Number(((mNet || 0) + (litNet || 0) + (phyNet || 0) + (chemNet || 0) + (bioNet || 0) + (socNet || 0)).toFixed(2));
    }
    if (type === 'TYT') {
      return Number(((tNet || 0) + (mNet || 0) + (sNet || 0) + (socNet || 0) + (engNet || 0)).toFixed(2));
    }
    // YKS Genel
    return Number(((tNet || 0) + (mNet || 0) + (sNet || 0) + (socNet || 0) + (litNet || 0) + (phyNet || 0) + (chemNet || 0) + (bioNet || 0) + (engNet || 0)).toFixed(2));
  };

  const handleExamTypeChange = (newType: MockExam['examType']) => {
    setExamType(newType);
    if (newType === 'LGS') {
      setTitle('LGS Genel Deneme Sınavı');
      setTurkishNet(15);
      setMathNet(12);
      setScienceNet(14);
      setSocialNet(8);
      setReligionNet(8);
      setEnglishNet(8);
      setLiteratureNet(0);
      setPhysicsNet(0);
      setChemistryNet(0);
      setBiologyNet(0);
    } else if (newType === 'TYT') {
      setTitle('3D Yayınları TYT Genel Deneme');
      setTurkishNet(30);
      setMathNet(25);
      setScienceNet(15);
      setSocialNet(15);
      setReligionNet(0);
      setEnglishNet(0);
      setLiteratureNet(0);
      setPhysicsNet(0);
      setChemistryNet(0);
      setBiologyNet(0);
    } else if (newType === 'AYT') {
      setTitle('3D Yayınları AYT Denemesi');
      setTurkishNet(0);
      setMathNet(25);
      setScienceNet(0);
      setSocialNet(10);
      setReligionNet(0);
      setEnglishNet(0);
      setLiteratureNet(18);
      setPhysicsNet(10);
      setChemistryNet(9);
      setBiologyNet(9);
    } else {
      setTitle('YKS Türkiye Geneli Denemesi');
      setTurkishNet(30);
      setMathNet(25);
      setScienceNet(15);
      setSocialNet(15);
      setReligionNet(0);
      setEnglishNet(0);
      setLiteratureNet(0);
      setPhysicsNet(0);
      setChemistryNet(0);
      setBiologyNet(0);
    }
  };

  const liveTotalNet = computeTotalNet(
    examType,
    turkishNet,
    mathNet,
    scienceNet,
    socialNet,
    religionNet,
    englishNet,
    literatureNet,
    physicsNet,
    chemistryNet,
    biologyNet
  );

  const sortedExams = [...exams].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const latestExam = sortedExams.length > 0 ? sortedExams[sortedExams.length - 1] : null;
  const previousExam = sortedExams.length > 1 ? sortedExams[sortedExams.length - 2] : null;

  const netDiff =
    latestExam && previousExam
      ? Number((latestExam.totalNet - previousExam.totalNet).toFixed(2))
      : 0;

  const handleSubmitNewExam = (e: React.FormEvent) => {
    e.preventDefault();
    const totalNet = liveTotalNet;
    const estimatedScore = Math.round(200 + totalNet * 3.1);
    const estRankMin = Math.max(1000, Math.round(50000 - totalNet * 420));
    const estRankMax = estRankMin + 3000;

    const newExamItem: MockExam = {
      id: Date.now().toString(),
      date,
      title,
      examType,
      turkishNet: examType === 'AYT' ? 0 : turkishNet,
      mathNet,
      scienceNet: examType === 'AYT' ? 0 : scienceNet,
      socialNet,
      religionNet: examType === 'TYT' ? 0 : religionNet,
      englishNet,
      literatureNet: examType === 'AYT' ? literatureNet : 0,
      physicsNet: examType === 'AYT' ? physicsNet : 0,
      chemistryNet: examType === 'AYT' ? chemistryNet : 0,
      biologyNet: examType === 'AYT' ? biologyNet : 0,
      totalNet,
      totalCorrect: Math.round(totalNet * 1.1),
      totalWrong: 15,
      totalEmpty: 5,
      estimatedScore,
      estimatedRanking: `${estRankMin.toLocaleString('tr-TR')} - ${estRankMax.toLocaleString('tr-TR')}`,
      wrongTopics: wrongTopics.split(',').map((t) => t.trim()).filter(Boolean),
      notes,
    };

    onAddExam(newExamItem);
    setIsModalOpen(false);
  };

  // Extract Top 5 Wrong Topics across all exams
  const allWrongTopicsMap: Record<string, number> = {};
  exams.forEach((ex) => {
    ex.wrongTopics.forEach((top) => {
      allWrongTopicsMap[top] = (allWrongTopicsMap[top] || 0) + 1;
    });
  });

  const sortedWrongTopics = Object.entries(allWrongTopicsMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <LineChartIcon className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl font-extrabold text-slate-900">Deneme Analiz & Net Takip Sistemi</h2>
          </div>
          <p className="text-xs text-slate-600">
            Sınav performans grafikleri, sıralama tahminleri, net artış/düşüş oranları ve konu eksik analizi
          </p>
        </div>

        {canAddEditExam ? (
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2.5 rounded-lg transition shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Yeni Deneme Sonucu Ekle</span>
          </button>
        ) : (
          <div className="text-xs bg-slate-100 text-slate-700 px-3.5 py-2 rounded-lg border border-slate-300 font-semibold flex items-center space-x-1.5">
            <Lock className="w-4 h-4 text-slate-500" />
            <span>Veli / Öğrenci Görünümü (Deneme Ekleme Yalnızca Koç/Yönetici Tarafından Yapılır)</span>
          </div>
        )}
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Latest Total Net */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
            <span>Son Deneme Neti</span>
            {netDiff >= 0 ? (
              <span className="flex items-center text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                <TrendingUp className="h-3.5 w-3.5 mr-1" />
                +{netDiff} Net
              </span>
            ) : (
              <span className="flex items-center text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                <TrendingDown className="h-3.5 w-3.5 mr-1" />
                {netDiff} Net
              </span>
            )}
          </div>
          <div className="text-3xl font-black text-slate-900">
            {latestExam ? latestExam.totalNet : profile.lastExamNets.totalNet}{' '}
            <span className="text-xs font-normal text-slate-400">/ Hedef: {profile.targetNet}</span>
          </div>
          <p className="text-xs text-slate-500 truncate">{latestExam?.title || 'Son Sınav'}</p>
        </div>

        {/* Estimated Ranking Range */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
            <span>Tahmini Sınav Sıralaması</span>
            <Award className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-xl font-extrabold text-blue-700">
            {latestExam?.estimatedRanking || '8.500 - 11.000'}
          </div>
          <p className="text-xs text-slate-500">ÖSYM & LGS Türkiye Geneli Katsayısı</p>
        </div>

        {/* Success Percentage */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
            <span>Hedefe Ulaşma Yüzdesi</span>
            <BarChart2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-black text-slate-900">
            %{Math.min(100, Math.round(((latestExam?.totalNet || profile.lastExamNets.totalNet) / profile.targetNet) * 100))}
          </div>
          <p className="text-xs text-slate-500">Kritik Sınav Hedefine Oran</p>
        </div>

        {/* Top Critical Topic */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-500">
            <span>En Kritik Konu Eksiği</span>
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          </div>
          <div className="text-sm font-bold text-rose-700 truncate">
            {sortedWrongTopics[0]?.[0] || 'Geometri Üçgenler'}
          </div>
          <p className="text-xs text-slate-500">Son 3 denemede en çok hata yapılan alan</p>
        </div>
      </div>

      {/* Net Progression Chart (Recharts) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-3 border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Deneme Net Gelişim Grafiği</h3>
            <p className="text-xs text-slate-500">Ders bazlı ve toplam netlerin zaman içindeki değişimi</p>
          </div>
          <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-3 py-1 rounded-full border border-slate-200">
            {sortedExams.length} Deneme Sınavı Kayıtlı
          </span>
        </div>

        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sortedExams}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="title" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 120]} tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Line type="monotone" dataKey="totalNet" name="Toplam Net" stroke="#2563eb" strokeWidth={3} activeDot={{ r: 8 }} />
              <Line type="monotone" dataKey="turkishNet" name="Türkçe" stroke="#10b981" strokeWidth={2} />
              <Line type="monotone" dataKey="mathNet" name="Matematik" stroke="#f59e0b" strokeWidth={2} />
              <Line type="monotone" dataKey="scienceNet" name="Fen" stroke="#8b5cf6" strokeWidth={2} />
              <Line type="monotone" dataKey="socialNet" name="Sosyal" stroke="#ec4899" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid: Top 5 Critical Topics & Recent Exam History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (1 col): Top 5 Critical Weak Topics */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2 border-b pb-3 border-slate-100">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <span>En Kritik 5 Konu Eksiği</span>
          </h3>

          <p className="text-xs text-slate-500">
            Son denemelerde en çok yanlış yapılan ve gelecek hafta programına eklenmesi gereken konular:
          </p>

          <div className="space-y-2.5">
            {sortedWrongTopics.length > 0 ? (
              sortedWrongTopics.map(([topicName, count], idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-amber-50/60 border border-amber-200/80 rounded-lg text-xs font-semibold text-slate-800">
                  <div className="flex items-center space-x-2">
                    <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-900 font-bold flex items-center justify-center text-[10px]">
                      {idx + 1}
                    </span>
                    <span>{topicName}</span>
                  </div>
                  <span className="text-amber-800 font-extrabold bg-amber-100 px-2 py-0.5 rounded text-[11px]">
                    {count} Yanlış
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic">Henüz yeterli yanlış verisi girilmedi.</p>
            )}
          </div>
        </div>

        {/* Right Column (2 cols): Detailed Exam History */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2 border-b pb-3 border-slate-100">
            <BookOpen className="h-5 w-5 text-blue-600" />
            <span>Geçmiş Deneme Sınavları Listesi</span>
          </h3>

          <div className="divide-y divide-slate-100 text-xs">
            {sortedExams.map((exam) => (
              <div key={exam.id} className="py-3 px-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 hover:bg-slate-50/80 rounded-xl transition group">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-900 text-sm">{exam.title}</span>
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                      {exam.date}
                    </span>
                    {exam.examType && (
                      <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">
                        {exam.examType}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 text-slate-600">
                    <span>Türkçe: <strong>{exam.turkishNet}</strong></span>
                    <span>Mat: <strong>{exam.mathNet}</strong></span>
                    <span>Fen: <strong>{exam.scienceNet}</strong></span>
                    <span>Sosyal: <strong>{exam.socialNet}</strong></span>
                    {exam.religionNet ? <span>Din: <strong>{exam.religionNet}</strong></span> : null}
                    {exam.englishNet ? <span>İng: <strong>{exam.englishNet}</strong></span> : null}
                  </div>
                  {exam.wrongTopics && exam.wrongTopics.length > 0 && (
                    <p className="text-[11px] text-rose-600">
                      <strong>Yanlışlar:</strong> {exam.wrongTopics.join(', ')}
                    </p>
                  )}
                </div>

                <div className="flex items-center space-x-3 self-end sm:self-center">
                  <div className="text-right">
                    <span className="text-base font-black text-blue-700 block">{exam.totalNet} Net</span>
                    <span className="text-[10px] text-slate-400">Sıralama: {exam.estimatedRanking}</span>
                  </div>

                  {canAddEditExam && (
                    <button
                      type="button"
                      onClick={() => setDeleteTargetExam(exam)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      title="Bu Denemeyi Sil"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Delete Exam Confirmation Modal */}
      {deleteTargetExam && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6 w-full max-w-md space-y-4 text-slate-900 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="p-3 bg-rose-100 rounded-xl">
                <Trash2 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Deneme Sınavını Sil</h3>
                <p className="text-xs text-slate-500">Bu işlem bu deneme sonucunu kalıcı olarak kaldıracaktır.</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1">
              <p className="font-bold text-slate-900">{deleteTargetExam.title}</p>
              <div className="flex justify-between text-slate-500">
                <span>Tarih: {deleteTargetExam.date}</span>
                <span className="font-bold text-blue-700">{deleteTargetExam.totalNet} Net</span>
              </div>
            </div>

            <p className="text-xs text-slate-600">
              Bu deneme sınavı kaydını silmek istediğinizden emin misiniz?
            </p>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteTargetExam(null)}
                className="px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteExam(deleteTargetExam.id);
                  setDeleteTargetExam(null);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition shadow-xs"
              >
                Evet, Denemeyi Sil
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Exam Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-xl shadow-xl border border-slate-200 w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3 border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Yeni Deneme Sonucu Kaydet</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitNewExam} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Deneme Adı / Yayın *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                  placeholder="3D Yayınları TYT Genel Deneme"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tarih</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Sınav Türü</label>
                  <select
                    value={examType}
                    onChange={(e) => handleExamTypeChange(e.target.value as any)}
                    className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="TYT">TYT</option>
                    <option value="AYT">AYT</option>
                    <option value="LGS">LGS</option>
                    <option value="YKS">YKS Genel</option>
                  </select>
                </div>
              </div>

              {/* Calculated Total Net Live Banner */}
              <div className="bg-blue-50/80 border border-blue-200 p-2.5 rounded-xl flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  <span className="text-xs font-bold text-slate-800">Hesaplanan Toplam Net:</span>
                </div>
                <span className="text-sm font-black text-blue-700 bg-white px-3 py-1 rounded-lg border border-blue-100 shadow-2xs">
                  {liveTotalNet} Net
                </span>
              </div>

              {/* Exam Net Inputs depending on Exam Type */}
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-700 border-b pb-1.5 border-slate-200">
                  <span>Ders Netleri</span>
                  {examType === 'LGS' && <span className="text-amber-700 bg-amber-100 px-2 py-0.5 rounded">LGS (6 Ders)</span>}
                  {examType === 'TYT' && <span className="text-slate-800 bg-slate-200 px-2 py-0.5 rounded">TYT / YDT</span>}
                  {examType === 'AYT' && <span className="text-blue-800 bg-blue-100 px-2 py-0.5 rounded">AYT Branşlar</span>}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      {examType === 'AYT' ? 'T. Dili ve Edebiyatı' : 'Türkçe Net'}
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      value={examType === 'AYT' ? literatureNet : turkishNet}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        if (examType === 'AYT') setLiteratureNet(val);
                        else setTurkishNet(val);
                      }}
                      className="w-full p-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      {examType === 'AYT' ? 'AYT Matematik' : 'Matematik Net'}
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      value={mathNet}
                      onChange={(e) => setMathNet(parseFloat(e.target.value) || 0)}
                      className="w-full p-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      {examType === 'AYT' ? 'AYT Fizik' : 'Fen Bilimleri Net'}
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      value={examType === 'AYT' ? physicsNet : scienceNet}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        if (examType === 'AYT') setPhysicsNet(val);
                        else setScienceNet(val);
                      }}
                      className="w-full p-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    />
                  </div>

                  {examType === 'AYT' ? (
                    <>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">AYT Kimya Net</label>
                        <input
                          type="number"
                          step="0.25"
                          value={chemistryNet}
                          onChange={(e) => setChemistryNet(parseFloat(e.target.value) || 0)}
                          className="w-full p-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">AYT Biyoloji Net</label>
                        <input
                          type="number"
                          step="0.25"
                          value={biologyNet}
                          onChange={(e) => setBiologyNet(parseFloat(e.target.value) || 0)}
                          className="w-full p-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">Tarih / Sosyal Net</label>
                        <input
                          type="number"
                          step="0.25"
                          value={socialNet}
                          onChange={(e) => setSocialNet(parseFloat(e.target.value) || 0)}
                          className="w-full p-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          {examType === 'LGS' ? 'T.C. İnkılap Net' : 'Sosyal Bilgiler Net'}
                        </label>
                        <input
                          type="number"
                          step="0.25"
                          value={socialNet}
                          onChange={(e) => setSocialNet(parseFloat(e.target.value) || 0)}
                          className="w-full p-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-amber-800 mb-1">Din Kültürü Net</label>
                        <input
                          type="number"
                          step="0.25"
                          value={religionNet}
                          onChange={(e) => setReligionNet(parseFloat(e.target.value) || 0)}
                          className="w-full p-1.5 text-xs border border-amber-300 bg-amber-50/60 rounded-lg font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-blue-800 mb-1">İngilizce / YDT Net</label>
                        <input
                          type="number"
                          step="0.25"
                          value={englishNet}
                          onChange={(e) => setEnglishNet(parseFloat(e.target.value) || 0)}
                          className="w-full p-1.5 text-xs border border-blue-300 bg-blue-50/60 rounded-lg font-bold"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Yanlış Yapılan Konular (Virgülle ayırın)</label>
                <input
                  type="text"
                  value={wrongTopics}
                  onChange={(e) => setWrongTopics(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                  placeholder="Geometri Analitik, Fizik Optik"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Sınav Notları & Sınav Anı Gözlemi</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg"
                  placeholder="Süre yetti ancak son dakikalarda acele ettim."
                />
              </div>

              <div className="pt-3 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border rounded-lg text-slate-600 hover:bg-slate-50"
                >
                  İptal
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg">
                  Denemeyi Kaydet & Analiz Et
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
