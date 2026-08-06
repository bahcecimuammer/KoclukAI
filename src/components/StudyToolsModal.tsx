import React, { useState } from 'react';
import { X, BookOpenCheck, Brain, Flame, Clock, Award, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface StudyToolsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StudyToolsModal: React.FC<StudyToolsModalProps> = ({ isOpen, onClose }) => {
  const [activeTechnique, setActiveTechnique] = useState<string>('feynman');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <BookOpenCheck className="h-6 w-6 text-amber-400" />
            <div>
              <h2 className="text-lg font-bold">Bilimsel Çalışma Teknikleri Rehberi</h2>
              <p className="text-xs text-slate-400">Öğrenme Bilimi, Hafıza ve Performans Protokolleri</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-100 border-b border-slate-200 px-6 py-2.5 flex space-x-2 overflow-x-auto text-xs font-semibold scrollbar-none">
          <button
            onClick={() => setActiveTechnique('feynman')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition ${
              activeTechnique === 'feynman' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-200'
            }`}
          >
            Feynman Tekniği
          </button>

          <button
            onClick={() => setActiveTechnique('spaced')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition ${
              activeTechnique === 'spaced' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-200'
            }`}
          >
            Aralıklı Tekrar (Spaced Repetition)
          </button>

          <button
            onClick={() => setActiveTechnique('active')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition ${
              activeTechnique === 'active' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-200'
            }`}
          >
            Aktif Tekrar (Active Recall)
          </button>

          <button
            onClick={() => setActiveTechnique('pareto')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition ${
              activeTechnique === 'pareto' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-200'
            }`}
          >
            Pareto Prensibi (80/20)
          </button>

          <button
            onClick={() => setActiveTechnique('error')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition ${
              activeTechnique === 'error' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-200'
            }`}
          >
            Yanlış Defteri Sistemi
          </button>

          <button
            onClick={() => setActiveTechnique('huberman')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition ${
              activeTechnique === 'huberman' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-200'
            }`}
          >
            Huberman & Newport Protokolü
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 text-xs sm:text-sm text-slate-800 space-y-4">
          {activeTechnique === 'feynman' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-slate-900 border-b pb-2">
                Feynman Tekniği: Derinlemesine Kavrama (4 Adım)
              </h3>
              <p className="text-slate-600 leading-relaxed">
                Nobel ödüllü fizikçi Richard Feynman tarafından geliştirilen bu yöntem, karmaşık akademik konuları bir çocuğa anlatır gibi basitleştirerek zihinde kalıcı hale getirir.
              </p>
              <div className="space-y-2">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <strong className="text-blue-700">1. Konuyu Seçin ve Başlık Atın:</strong> Öğrenmek istediğiniz konuyu bir kâğıdın en üstüne yazın.
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <strong className="text-blue-700">2. 12 Yaşındaki Birine Anlatır Gibi Yazın:</strong> Jargon kullanmadan, en basit terimlerle kendi cümlelerinizle konuyu açıklayın.
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <strong className="text-blue-700">3. Takıldığınız Noktaları Tespit Edin:</strong> Anlatırken takıldığınız veya açıklayamadığınız yerler, konudaki asıl eksiğinizdir.
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <strong className="text-blue-700">4. Kaynağa Dönün ve Basitleştirin:</strong> Eksik yeri kitaptan tekrar okuyun ve analojiler (benzetmeler) kurarak anlatımı tamamlayın.
                </div>
              </div>
            </div>
          )}

          {activeTechnique === 'spaced' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-slate-900 border-b pb-2">
                Aralıklı Tekrar (Spaced Repetition & Ebbinghaus Eğrisi)
              </h3>
              <p className="text-slate-600 leading-relaxed">
                Unutma eğrisine göre öğrenilen bilgilerin %70'i ilk 24 saat içinde unutulur. Belirli zaman aralıklarıyla yapılan kısa tekrarlar hafızayı güçlendirir.
              </p>
              <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl space-y-2">
                <h4 className="font-bold text-purple-900 text-xs uppercase">Önerilen Tekrar Takvimi:</h4>
                <ul className="list-disc pl-4 space-y-1 text-slate-800">
                  <li><strong>1. Tekrar:</strong> Konunun çalışıldığı günün akşamı (10-15 dakika gözden geçirme)</li>
                  <li><strong>2. Tekrar:</strong> 24 saat sonra (3-5 soru çözümü ile kontrol)</li>
                  <li><strong>3. Tekrar:</strong> 7 gün sonra (Kavram haritası incelemesi)</li>
                  <li><strong>4. Tekrar:</strong> 30 gün sonra (Karma deneme çözümü)</li>
                </ul>
              </div>
            </div>
          )}

          {activeTechnique === 'active' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-slate-900 border-b pb-2">
                Aktif Tekrar (Active Recall)
              </h3>
              <p className="text-slate-600 leading-relaxed">
                Notları pasif bir şekilde tekrar tekrar okumak vakit kaybıdır. Beyne "bilgiyi çağırma" çağrısı yapmak (soru çözmek, kendi kendine soru sormak, kapalı kitap özet çıkarmak) öğrenmenin en etkili yoludur.
              </p>
            </div>
          )}

          {activeTechnique === 'pareto' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-slate-900 border-b pb-2">
                Pareto Prensibi (80/20 Kuralı)
              </h3>
              <p className="text-slate-600 leading-relaxed">
                Sınavdaki netlerinizin %80'i, müfredat konularının ve soru tiplerinin %20'sinden gelir. ÖSYM ve LGS çıkmış soruları incelenerek en çok soru getiren kilit %20'lik konulara öncelik verilmelidir.
              </p>
            </div>
          )}

          {activeTechnique === 'error' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-slate-900 border-b pb-2">
                Yanlış Defteri ve Hata Analiz Sistemi
              </h3>
              <p className="text-slate-600 leading-relaxed">
                Gerçek net artışı, doğru yapılan 100 soruda değil; yanlış yapılan 1 sorunun nedenini öğrenmekte gizlidir.
              </p>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <strong className="text-amber-900">Kurallar:</strong> Denemelerde yanlış veya boş bırakılan her soru kesilip deftere yapıştırılmalı veya fotoğrafı klasörlenmelidir. Sorunun çözüm adımları ve yapılan hata türü (Dikkat hatası / Konu eksikliği / Süre stresi) altına not edilmelidir.
              </div>
            </div>
          )}

          {activeTechnique === 'huberman' && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-slate-900 border-b pb-2">
                Huberman & Newport Performans Protokolleri
              </h3>
              <p className="text-slate-600 leading-relaxed">
                Stanford Nörobiyoloğu Dr. Andrew Huberman ve MIT Profesörü Cal Newport'un bilişsel performans tavsiyeleri:
              </p>
              <ul className="list-disc pl-4 space-y-1.5 text-slate-800">
                <li><strong>Güneş Işığı Protokolü:</strong> Sabah uyandıktan sonraki ilk 30 dakika içinde 10 dakika gün ışığı almak kortizol ve dopamin salgısını düzenler, odaklanmayı artırır.</li>
                <li><strong>Sonsuz Bildirim Modu:</strong> Çalışma esnasında telefon başka bir odada şarja takılmalıdır. Telefonun masa üstünde durması dahi zihinsel kapasiteyi %15 düşürür.</li>
                <li><strong>Physiological Sigh (Nöro-Nefes):</strong> Sınav anında kaygı yükseldiğinde 2 defa burnundan derin nefes alıp ağızdan yavaşça vermek parasempatik sinir sistemini 30 saniyede sakinleştirir.</li>
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-100 border-t border-slate-200 px-6 py-3 text-right">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 text-white font-bold text-xs rounded-lg hover:bg-slate-800 transition"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
