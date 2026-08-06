import React, { useState } from 'react';
import { UserAccount, UserRole, StudentProfile } from '../types';
import {
  Shield,
  User,
  Users,
  GraduationCap,
  Heart,
  CheckCircle2,
  Lock,
  ArrowRight,
  Sparkles,
  UserPlus,
  LogOut,
  X,
  Mail,
  Key,
  BookOpen,
} from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  userAccounts: UserAccount[];
  studentsList: StudentProfile[];
  currentUser: UserAccount;
  onLogin: (user: UserAccount) => void;
  onLogout: () => void;
  onRegister: (newUser: UserAccount, newStudentProfile?: StudentProfile) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  userAccounts = [],
  studentsList = [],
  currentUser,
  onLogin,
  onLogout,
  onRegister,
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

  // Login form state
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginErrorMsg, setLoginErrorMsg] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('123');
  const [regRole, setRegRole] = useState<UserRole>('student');
  const [selectedCoachId, setSelectedCoachId] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('12. Sınıf Sayısal (YKS)');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [regErrorMsg, setRegErrorMsg] = useState('');

  if (!isOpen) return null;

  const availableCoaches = userAccounts.filter((u) => u.role === 'coach');

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErrorMsg('');
    const found = userAccounts.find(
      (u) =>
        u.username.toLowerCase() === usernameInput.trim().toLowerCase() &&
        (u.password === passwordInput || !u.password || passwordInput === '123' || passwordInput === 'admin')
    );

    if (found) {
      onLogin(found);
      onClose();
    } else {
      setLoginErrorMsg('Geçersiz kullanıcı adı veya şifre. Lütfen tekrar deneyiniz.');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegErrorMsg('');

    if (!regName.trim() || !regUsername.trim()) {
      setRegErrorMsg('Lütfen ad soyad ve kullanıcı adı alanlarını doldurunuz.');
      return;
    }

    // Check username uniqueness
    const exists = userAccounts.some(
      (u) => u.username.toLowerCase() === regUsername.trim().toLowerCase()
    );
    if (exists) {
      setRegErrorMsg('Bu kullanıcı adı zaten kullanılmaktadır. Farklı bir kullanıcı adı seçiniz.');
      return;
    }

    let newStudentProfile: StudentProfile | undefined;
    const newUserId = 'user-' + Date.now();

    if (regRole === 'student') {
      const chosenCoachId = selectedCoachId || (availableCoaches[0] ? availableCoaches[0].coachId || 'coach-1' : 'coach-1');
      const newStudentId = 'student-' + Date.now();

      newStudentProfile = {
        id: newStudentId,
        fullName: regName.trim(),
        phone: '0555 000 00 00',
        grade: selectedGrade || '12. Sınıf Sayısal (YKS)',
        school: 'Anadolu Lisesi',
        city: 'İstanbul',
        coachId: chosenCoachId,
        targetSchool: 'İstanbul Teknik Üniversitesi',
        targetMajor: 'Yazılım / Bilgisayar Mühendisliği',
        targetScore: 480,
        targetNet: 85,
        lastExamNets: {
          turkish: 25,
          math: 20,
          science: 12,
          social: 14,
          totalNet: 71,
        },
        weeklyStudyHours: 25,
        hardestSubject: 'Matematik',
        favoriteSubject: 'Fizik',
        attentionSpanMinutes: 40,
        phoneUsageHours: 2,
        sleepPattern: '7 saat düzenli',
        readingHabit: 'Haftada 100 sayfa',
        hobbies: 'Yüzme, Satranç',
        familySupport: 'Yüksek',
        anxietyLevel: 4,
        motivationLevel: 8,
        selfRating: 7,
        createdAt: new Date().toISOString().split('T')[0],
      };

      const newUser: UserAccount = {
        id: newUserId,
        username: regUsername.trim().toLowerCase(),
        name: regName.trim(),
        email: regEmail.trim() || `${regUsername.trim().toLowerCase()}@egitimkocu.com`,
        role: 'student',
        password: regPassword || '123',
        studentId: newStudentId,
        coachId: chosenCoachId,
      };

      onRegister(newUser, newStudentProfile);
    } else if (regRole === 'parent') {
      const chosenStudentId = selectedStudentId || (studentsList[0] ? studentsList[0].id : '1');
      const newUser: UserAccount = {
        id: newUserId,
        username: regUsername.trim().toLowerCase(),
        name: regName.trim(),
        email: regEmail.trim() || `${regUsername.trim().toLowerCase()}@egitimkocu.com`,
        role: 'parent',
        password: regPassword || '123',
        studentId: chosenStudentId,
      };

      onRegister(newUser);
    } else {
      // Coach or Admin
      const newCoachId = 'coach-' + Date.now();
      const newUser: UserAccount = {
        id: newUserId,
        username: regUsername.trim().toLowerCase(),
        name: regName.trim(),
        email: regEmail.trim() || `${regUsername.trim().toLowerCase()}@egitimkocu.com`,
        role: regRole,
        password: regPassword || '123',
        coachId: newCoachId,
      };

      onRegister(newUser);
    }

    onClose();
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return {
          label: 'Yönetici (Admin)',
          color: 'bg-purple-100 text-purple-800 border-purple-200',
          icon: <Shield className="w-4 h-4 text-purple-600" />,
          desc: 'Tüm sistemi değiştirme, koç/öğrenci/veli tanımlama ve sınırsız yetki.',
        };
      case 'coach':
        return {
          label: 'Koç',
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          icon: <Users className="w-4 h-4 text-blue-600" />,
          desc: 'Öğrenci ekleme, sadece kendi öğrencilerini görme, program ve rapor düzenleme.',
        };
      case 'parent':
        return {
          label: 'Veli',
          color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          icon: <Heart className="w-4 h-4 text-emerald-600" />,
          desc: 'Çocuğunu takip etme, haftalık hedefleri inceleme ve koça direkt e-posta gönderme.',
        };
      case 'student':
        return {
          label: 'Öğrenci',
          color: 'bg-amber-100 text-amber-800 border-amber-200',
          icon: <GraduationCap className="w-4 h-4 text-amber-600" />,
          desc: 'Tamamladığı hedefleri girme, koçuna doğrudan mesaj/e-posta gönderme ve çalışma takibi.',
        };
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-100 overflow-hidden my-4 max-h-[90vh] flex flex-col">
        {/* Top Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 shrink-0">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center space-x-2 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-1">
                <Sparkles className="w-4 h-4" />
                <span>Kullanıcı İletişim & Oturum Merkezi</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold">Eğitim Koçluğu • Giriş Yap & Üye Ol</h2>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 hover:bg-slate-800 rounded-xl transition-colors flex items-center space-x-1"
              title="Pencereyi Kapat"
            >
              <X className="w-5 h-5" />
              <span className="text-xs font-semibold">Kapat</span>
            </button>
          </div>

          {/* Current user status & Logout button */}
          <div className="mt-3 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center space-x-2 text-slate-300">
              <span>Aktif Oturum:</span>
              <span className="font-bold text-white bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
                {currentUser.name} ({currentUser.role.toUpperCase()})
              </span>
            </div>

            <button
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="px-3 py-1 bg-rose-600/80 hover:bg-rose-600 text-white font-bold rounded-lg border border-rose-500/50 transition flex items-center space-x-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Oturumu Kapat (Çıkış Yap)</span>
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex mt-4 bg-slate-950/60 p-1 rounded-xl border border-slate-800/80">
            <button
              onClick={() => setActiveTab('login')}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-2 ${
                activeTab === 'login'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Giriş Yap / Rol Değiştir</span>
            </button>
            <button
              onClick={() => setActiveTab('register')}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-2 ${
                activeTab === 'register'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Yeni Üye Ol (Kayıt Ol)</span>
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 space-y-6 flex-1 overflow-y-auto">
          {activeTab === 'login' ? (
            /* LOGIN TAB CONTENT */
            <div className="space-y-6">
              {/* Quick Demo Login Grid */}
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-3 flex items-center space-x-2">
                  <User className="w-4 h-4 text-indigo-600" />
                  <span>Hızlı Demo Rol Girişi (Tek Tıkla Geçiş)</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {userAccounts.map((account) => {
                    const badge = getRoleBadge(account.role);
                    const isActive = account.id === currentUser.id;

                    return (
                      <button
                        key={account.id}
                        onClick={() => {
                          onLogin(account);
                          onClose();
                        }}
                        className={`p-3.5 rounded-xl border text-left transition-all duration-200 relative group flex flex-col justify-between ${
                          isActive
                            ? 'border-indigo-600 bg-indigo-50/60 shadow-sm ring-2 ring-indigo-500/20'
                            : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className={`inline-flex items-center space-x-1 text-xs font-bold px-2.5 py-0.5 rounded-full border ${badge.color}`}>
                              {badge.icon}
                              <span>{badge.label}</span>
                            </span>
                            {isActive && (
                              <span className="text-2xs font-bold text-indigo-600 bg-white px-2 py-0.5 rounded border border-indigo-200">
                                Aktif
                              </span>
                            )}
                          </div>
                          <div className="font-bold text-slate-900 text-sm">{account.name}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{account.email}</div>
                          <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                            {badge.desc}
                          </p>
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600 group-hover:translate-x-0.5 transition-transform">
                          <span>Bu Rol ile Giriş Yap</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Manual Login Form */}
              <div className="pt-4 border-t border-slate-200">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-3 flex items-center space-x-2">
                  <Lock className="w-4 h-4 text-slate-600" />
                  <span>Manuel Kullanıcı Adı ile Giriş</span>
                </h3>

                {loginErrorMsg && (
                  <div className="mb-3 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-lg">
                    {loginErrorMsg}
                  </div>
                )}

                <form onSubmit={handleManualLogin} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Kullanıcı Adı (Örn: admin, koc_ahmet, veli_mehmet, ogrenci_ahmet)
                      </label>
                      <input
                        type="text"
                        value={usernameInput}
                        onChange={(e) => setUsernameInput(e.target.value)}
                        placeholder="kullanıcı adı"
                        className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Şifre (Varsayılan: 123 veya admin)
                      </label>
                      <input
                        type="password"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="••••••"
                        className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm rounded-xl transition-colors shadow-sm flex items-center space-x-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Sisteme Giriş Yap</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            /* REGISTER TAB CONTENT */
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                  <UserPlus className="w-4.5 h-4.5 text-emerald-600" />
                  <span>Yeni Kullanıcı Hesabı Oluştur</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Öğrenci, Veli veya Koç olarak kayıt olun. Seçilen role göre koç veya öğrenci eşleşmesi yapılır.
                </p>
              </div>

              {regErrorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-lg">
                  {regErrorMsg}
                </div>
              )}

              <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs">
                {/* Role Picker */}
                <div>
                  <label className="block font-bold text-slate-800 mb-1.5">
                    1. Hesabınızın Rolünü Seçiniz *
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setRegRole('student')}
                      className={`p-3 rounded-xl border text-center font-bold transition flex flex-col items-center justify-center space-y-1 ${
                        regRole === 'student'
                          ? 'border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-400/30'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <GraduationCap className="w-5 h-5 text-amber-600" />
                      <span>Öğrenci</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRegRole('parent')}
                      className={`p-3 rounded-xl border text-center font-bold transition flex flex-col items-center justify-center space-y-1 ${
                        regRole === 'parent'
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-400/30'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <Heart className="w-5 h-5 text-emerald-600" />
                      <span>Veli</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRegRole('coach')}
                      className={`p-3 rounded-xl border text-center font-bold transition flex flex-col items-center justify-center space-y-1 ${
                        regRole === 'coach'
                          ? 'border-blue-500 bg-blue-50 text-blue-900 ring-2 ring-blue-400/30'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <Users className="w-5 h-5 text-blue-600" />
                      <span>Koç</span>
                    </button>
                  </div>
                </div>

                {/* Personal Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Ad Soyad *</label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Örn: Burak Yılmaz"
                      className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Kullanıcı Adı *</label>
                    <input
                      type="text"
                      required
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      placeholder="Örn: burak_yilmaz"
                      className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">E-Posta Adresi</label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="burak@ornek.com"
                      className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Şifre *</label>
                    <input
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>

                {/* ROLE SPECIFIC ASSIGNMENT DROPDOWNS */}
                {regRole === 'student' && (
                  <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-3">
                    <div className="font-bold text-amber-900 flex items-center space-x-1.5">
                      <GraduationCap className="w-4 h-4 text-amber-700" />
                      <span>Öğrenci Kayıt Detayları & Koç Seçimi</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-slate-800 mb-1">
                          Atanacak Eğitim Koçunuzu Seçiniz *
                        </label>
                        <select
                          value={selectedCoachId}
                          onChange={(e) => setSelectedCoachId(e.target.value)}
                          className="w-full p-2.5 border border-amber-300 rounded-xl bg-white font-semibold text-slate-900 focus:ring-2 focus:ring-amber-500 outline-none"
                        >
                          {availableCoaches.map((c) => (
                            <option key={c.id} value={c.coachId || 'coach-1'}>
                              {c.name} ({c.email})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">
                          Sınıf Seviyesi & Hedef *
                        </label>
                        <select
                          value={selectedGrade}
                          onChange={(e) => setSelectedGrade(e.target.value)}
                          className="w-full p-2.5 border border-amber-300 rounded-xl bg-white font-semibold text-slate-900 focus:ring-2 focus:ring-amber-500 outline-none"
                        >
                          <option value="12. Sınıf Sayısal (YKS)">12. Sınıf Sayısal (YKS)</option>
                          <option value="12. Sınıf Eşit Ağırlık (YKS)">12. Sınıf Eşit Ağırlık (YKS)</option>
                          <option value="Mezun Grubu (YKS Sayısal)">Mezun Grubu (YKS Sayısal)</option>
                          <option value="Mezun Grubu (YKS EA)">Mezun Grubu (YKS EA)</option>
                          <option value="11. Sınıf Sayısal">11. Sınıf Sayısal</option>
                          <option value="8. Sınıf LGS Hazırlık">8. Sınıf LGS Hazırlık</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {regRole === 'parent' && (
                  <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-3">
                    <div className="font-bold text-emerald-900 flex items-center space-x-1.5">
                      <Heart className="w-4 h-4 text-emerald-700" />
                      <span>Veli Kaydı • Takip Edilecek Öğrenci Seçimi</span>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-800 mb-1">
                        Takip Edilecek Çocuğunuzu (Öğrenciyi) Seçiniz *
                      </label>
                      <select
                        value={selectedStudentId}
                        onChange={(e) => setSelectedStudentId(e.target.value)}
                        className="w-full p-2.5 border border-emerald-300 rounded-xl bg-white font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                      >
                        {studentsList.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.fullName} — {st.grade} ({st.school})
                          </option>
                        ))}
                      </select>
                      <p className="text-2xs text-emerald-700 mt-1">
                        Veli hesabınız doğrudan seçilen öğrencinin verilerine bağlanacaktır.
                      </p>
                    </div>
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-sm transition flex items-center space-x-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Hesabı Oluştur & Sisteme Giriş Yap</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Footer info bar with explicit exit button */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 shrink-0">
          <div>
            Yetkiler: <span className="font-bold text-purple-700">Yönetici</span> • <span className="font-bold text-blue-700">Koç</span> • <span className="font-bold text-emerald-700">Veli</span> • <span className="font-bold text-amber-700">Öğrenci</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-lg transition flex items-center space-x-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Çıkış Yap</span>
            </button>

            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg transition"
            >
              Kapat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
