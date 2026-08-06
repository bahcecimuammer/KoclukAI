import React, { useState } from 'react';
import { UserAccount, UserRole, StudentProfile } from '../types';
import { Shield, Users, UserPlus, Trash2, Edit2, Key, Check, X, GraduationCap, Heart, AlertCircle } from 'lucide-react';

interface UserManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  userAccounts: UserAccount[];
  studentsList: StudentProfile[];
  onUpdateUserAccounts: (accounts: UserAccount[]) => void;
  onUpdateStudentCoachAssignment: (studentId: string, coachId: string) => void;
}

export const UserManagementModal: React.FC<UserManagementModalProps> = ({
  isOpen,
  onClose,
  userAccounts = [],
  studentsList = [],
  onUpdateUserAccounts,
  onUpdateStudentCoachAssignment,
}) => {
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('coach');
  const [newPassword, setNewPassword] = useState('123');
  const [selectedStudentId, setSelectedStudentId] = useState('');

  if (!isOpen) return null;

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername || !newName) {
      alert('Lütfen kullanıcı adı ve ad soyad giriniz.');
      return;
    }

    const newUser: UserAccount = {
      id: 'user-' + Date.now(),
      username: newUsername.trim().toLowerCase(),
      name: newName.trim(),
      email: newEmail.trim() || `${newUsername.trim()}@egitimkocu.com`,
      role: newRole,
      password: newPassword || '123',
      coachId: newRole === 'coach' ? 'coach-' + Date.now() : undefined,
      studentId: (newRole === 'student' || newRole === 'parent') ? selectedStudentId : undefined,
    };

    onUpdateUserAccounts([...userAccounts, newUser]);
    setIsAddingUser(false);
    setNewUsername('');
    setNewName('');
    setNewEmail('');
  };

  const handleDeleteUser = (id: string) => {
    if (userAccounts.length <= 1) {
      alert('Sistemde en az 1 kullanıcı kalmalıdır.');
      return;
    }
    if (confirm('Bu kullanıcı hesabını silmek istediğinizden emin misiniz?')) {
      onUpdateUserAccounts(userAccounts.filter((u) => u.id !== id));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full border border-slate-100 overflow-hidden my-4 max-h-[90vh] flex flex-col">
        <div className="bg-slate-900 text-white p-5 flex justify-between items-center shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-500/20 text-purple-400 rounded-xl border border-purple-500/30">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Yönetici Paneli - Kullanıcı ve Rol Yönetimi</h2>
              <p className="text-xs text-slate-400">
                Sistem genelindeki tüm Koç, Öğrenci, Veli ve Yönetici hesaplarını yönetin.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 hover:bg-slate-800 rounded-xl text-xl font-bold transition-colors flex items-center space-x-1"
            title="Pencereyi Kapat"
          >
            <X className="w-5 h-5" />
            <span className="text-xs">Kapat</span>
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1 overflow-y-auto">
          {/* Top Actions */}
          <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="text-xs text-slate-600">
              Toplam Kayıtlı Kullanıcı: <strong className="text-slate-900">{userAccounts.length}</strong> | Kayıtlı Öğrenci Profili: <strong className="text-slate-900">{studentsList.length}</strong>
            </div>
            <button
              onClick={() => setIsAddingUser(!isAddingUser)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center space-x-1.5 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isAddingUser ? 'İptal' : 'Yeni Kullanıcı / Koç Ekle'}</span>
            </button>
          </div>

          {/* New User Form */}
          {isAddingUser && (
            <form onSubmit={handleCreateUser} className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-200 space-y-3">
              <h3 className="text-sm font-bold text-indigo-900 flex items-center space-x-2">
                <UserPlus className="w-4 h-4 text-indigo-600" />
                <span>Yeni Kullanıcı Tanımla</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Rol</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white"
                  >
                    <option value="admin">Yönetici (Admin)</option>
                    <option value="coach">Koç</option>
                    <option value="parent">Veli</option>
                    <option value="student">Öğrenci</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ad Soyad</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Örn: Mehmet Koç"
                    className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kullanıcı Adı</label>
                  <input
                    type="text"
                    required
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="kullanici_adi"
                    className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">E-posta</label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="ornek@egitimkocu.com"
                    className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Şifre</label>
                  <input
                    type="text"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white"
                  />
                </div>
              </div>

              {(newRole === 'student' || newRole === 'parent') && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Bağlı Öğrenci Profili</label>
                  <select
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white"
                  >
                    <option value="">-- Öğrenci Seçiniz --</option>
                    {studentsList.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.fullName} ({st.grade})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingUser(false)}
                  className="px-3 py-1.5 text-slate-600 bg-white border border-slate-200 text-xs font-semibold rounded-lg"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg shadow-xs"
                >
                  Kaydet
                </button>
              </div>
            </form>
          )}

          {/* User Accounts Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <th className="p-3">Kullanıcı / Ad Soyad</th>
                  <th className="p-3">Rol</th>
                  <th className="p-3">Kullanıcı Adı / E-posta</th>
                  <th className="p-3">Bağlantı / Koç Ataması</th>
                  <th className="p-3 text-right">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {userAccounts.map((user) => {
                  const linkedStudent = studentsList.find((s) => s.id === user.studentId);

                  return (
                    <tr key={user.id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900">{user.name}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-2xs font-bold uppercase ${
                            user.role === 'admin'
                              ? 'bg-purple-100 text-purple-800'
                              : user.role === 'coach'
                              ? 'bg-blue-100 text-blue-800'
                              : user.role === 'parent'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="p-3 text-slate-600">
                        <div>@{user.username}</div>
                        <div className="text-2xs text-slate-400">{user.email}</div>
                      </td>
                      <td className="p-3 text-slate-600">
                        {user.role === 'coach' && (
                          <span className="text-blue-700 font-semibold">
                            Sorumlu olduğu öğrenciler: {studentsList.filter((s) => s.coachId === user.coachId || (!s.coachId && user.coachId === 'coach-1')).length}
                          </span>
                        )}
                        {(user.role === 'student' || user.role === 'parent') && (
                          <span>{linkedStudent ? `Öğrenci: ${linkedStudent.fullName}` : 'Bağlı öğrenci yok'}</span>
                        )}
                        {user.role === 'admin' && <span className="text-purple-700 font-semibold">Sistem Geneli Yetkili</span>}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Student Coach Assignment Section */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center space-x-2">
              <Users className="w-4 h-4 text-blue-600" />
              <span>Öğrenci - Koç Atama Yönetimi</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {studentsList.map((st) => {
                const assignedCoachUser = userAccounts.find(
                  (u) => u.role === 'coach' && (u.coachId === st.coachId || (!st.coachId && u.coachId === 'coach-1'))
                );

                return (
                  <div key={st.id} className="bg-white p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-900 text-xs">{st.fullName}</div>
                      <div className="text-2xs text-slate-500">{st.grade} • {st.school}</div>
                    </div>
                    <select
                      value={st.coachId || 'coach-1'}
                      onChange={(e) => onUpdateStudentCoachAssignment(st.id, e.target.value)}
                      className="text-xs p-1.5 border border-slate-300 rounded bg-slate-50 text-slate-800 font-semibold"
                    >
                      {userAccounts
                        .filter((u) => u.role === 'coach')
                        .map((coach) => (
                          <option key={coach.id} value={coach.coachId || 'coach-1'}>
                            {coach.name}
                          </option>
                        ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Footer Bar */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500 shrink-0">
          <span>Tüm kullanıcı yetkileri ve koç-öğrenci eşleşmeleri anında kaydedilir.</span>
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition shadow-xs flex items-center space-x-1.5"
          >
            <X className="w-4 h-4 text-slate-400" />
            <span>Pencereyi Kapat</span>
          </button>
        </div>
      </div>
    </div>
  );
};
