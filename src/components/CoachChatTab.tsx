import React, { useState, useRef, useEffect } from 'react';
import { StudentProfile, ChatMessage, UserAccount, StudentMessage } from '../types';
import { Send, Bot, User, Sparkles, Loader2, Mail, MessageSquare, CheckCircle, Clock } from 'lucide-react';

interface CoachChatTabProps {
  profile: StudentProfile;
  currentUser?: UserAccount;
}

const QUICK_PROMPTS = [
  'Sınav kaygımı Andrew Huberman nefes protokolü ile nasıl yönetirim?',
  'Matematikte takıldığım konular için Feynman Tekniği nasıl uygulanır?',
  'Yanlış defteri (hata günlüğü) tutma kuralları nelerdir?',
  'Cal Newport Deep Work ile masada odağı kaybetmeden çalışma yöntemi',
  'James Clear Atomik Alışkanlıklar ile her gün masaya oturma tetikleyicisi',
  'Pomodoro molalarında beyin yorgunluğu nasıl atılır?',
];

export const CoachChatTab: React.FC<CoachChatTabProps> = ({ profile, currentUser }) => {
  const [activeSubTab, setActiveSubTab] = useState<'ai_chat' | 'direct_message'>('ai_chat');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'coach',
      text: `Merhaba ${profile.fullName}! Ben senin bilimsel eğitim koçunum. James Clear, Cal Newport, Andrew Huberman, Barbara Oakley ve Carol Dweck gibi bilim insanlarının metodolojilerini kullanarak hedefin olan ${profile.targetSchool} (${profile.targetMajor}) için yanındayım. Ders çalışma stratejin, sınav kaygın veya konu eksiklerin hakkında bana ne sormak istersin?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Student to Coach Direct Message/Email State
  const [directMsgType, setDirectMsgType] = useState<'chat' | 'email'>('email');
  const [emailSubject, setEmailSubject] = useState<string>('');
  const [directMsgText, setDirectMsgText] = useState<string>('');
  const [sentMessagesList, setSentMessagesList] = useState<StudentMessage[]>(() => {
    try {
      const saved = localStorage.getItem(`student_messages_${profile.id}`);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: 'msg-1',
        studentId: profile.id,
        studentName: profile.fullName,
        type: 'email',
        subject: 'Haftalık Program Soru Takibi',
        text: 'Hocam Merhaba, Bu haftaki Geometri soru hedeflerini tamamladım. Cuma günkü deneme sonuçlarımı sisteme işledim.',
        timestamp: new Date().toLocaleDateString('tr-TR') + ' 14:30',
        status: 'read',
      },
    ];
  });
  const [sendSuccessMsg, setSendSuccessMsg] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(`student_messages_${profile.id}`, JSON.stringify(sentMessagesList));
    } catch (e) {
      console.error(e);
    }
  }, [sentMessagesList, profile.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendDirectToCoach = (e: React.FormEvent) => {
    e.preventDefault();
    if (!directMsgText.trim()) return;

    const newMsg: StudentMessage = {
      id: 'msg-' + Date.now(),
      studentId: profile.id,
      studentName: profile.fullName,
      coachId: profile.coachId,
      type: directMsgType,
      subject: directMsgType === 'email' ? emailSubject.trim() || 'Öğrenci Bilgilendirme Notu' : undefined,
      text: directMsgText.trim(),
      timestamp: new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sent',
    };

    setSentMessagesList((prev) => [newMsg, ...prev]);
    setDirectMsgText('');
    setEmailSubject('');
    setSendSuccessMsg(
      directMsgType === 'email'
        ? 'E-postanız koçunuza başarıyla iletildi ve sisteme kaydedildi!'
        : 'Mesajınız koçunuza iletildi!'
    );
    setTimeout(() => setSendSuccessMsg(''), 5000);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/coach/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          studentContext: profile,
        }),
      });

      const data = await res.json();

      const coachMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'coach',
        text: data.text || 'Üzgünüm, şu an yanıt oluşturulamadı.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, coachMsg]);
    } catch (err) {
      console.error('Chat submit error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'coach',
          text: 'Bağlantı sırasında bir hata oluştu. Lütfen tekrar deneyin.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col min-h-[70vh] overflow-hidden">
      {/* Top Tab Bar */}
      <div className="bg-slate-900 text-white p-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-purple-600 rounded-lg">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold flex items-center space-x-1">
              <span>{profile.fullName} • İletişim & Koçluk Merkezi</span>
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            </h3>
            <p className="text-xs text-slate-400">
              Atanmış Koç Takibi • {profile.grade} ({profile.targetNet} Net Hedefi)
            </p>
          </div>
        </div>

        <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
          <button
            onClick={() => setActiveSubTab('ai_chat')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
              activeSubTab === 'ai_chat'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>AI Koç Asistanı</span>
          </button>
          <button
            onClick={() => setActiveSubTab('direct_message')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
              activeSubTab === 'direct_message'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Koçuma Mesaj / E-Posta</span>
          </button>
        </div>
      </div>

      {activeSubTab === 'ai_chat' ? (
        <div className="flex flex-col flex-1 h-[65vh] max-h-[750px]">
          {/* Quick Prompt Chips */}
          <div className="bg-slate-50 border-b border-slate-200 p-3 overflow-x-auto flex space-x-2 scrollbar-none">
            {QUICK_PROMPTS.map((promptText, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(promptText)}
                disabled={isLoading}
                className="text-[11px] bg-white hover:bg-purple-50 text-slate-700 hover:text-purple-800 border border-slate-300 hover:border-purple-300 font-medium px-3 py-1.5 rounded-full whitespace-nowrap transition flex-shrink-0 shadow-2xs"
              >
                {promptText}
              </button>
            ))}
          </div>

          {/* Messages Stream Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start space-x-2.5 ${
                  msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : 'flex-row'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs font-bold ${
                    msg.sender === 'user' ? 'bg-slate-800' : 'bg-purple-600'
                  }`}
                >
                  {msg.sender === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>

                <div
                  className={`max-w-[82%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm space-y-1 shadow-2xs ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none leading-relaxed'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.text}</div>
                  <div
                    className={`text-[10px] text-right pt-1 ${
                      msg.sender === 'user' ? 'text-blue-200' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center space-x-2 text-xs text-slate-500 bg-white p-3 rounded-2xl border border-slate-200 w-max">
                <Loader2 className="h-4 w-4 animate-spin text-purple-600" />
                <span>Koç analiz ediyor ve yanıt hazırlıyor...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <div className="p-3 bg-white border-t border-slate-200">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center space-x-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Eğitim koçunuza bir soru sorun (Örn: Sınavda süre yetiştirme taktiği)..."
                className="flex-1 text-xs sm:text-sm px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="bg-purple-600 hover:bg-purple-500 text-white px-5 py-3 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Gönder</span>
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* Direct Message to Human Coach Panel */
        <div className="p-6 space-y-6 bg-slate-50/50 flex-1">
          {sendSuccessMsg && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{sendSuccessMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-blue-600" />
                  <span>Koçunuza Doğrudan Mesaj / E-Posta İletin</span>
                </h3>
                <span className="text-2xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded font-bold border border-blue-200">
                  Öğrenci & Veli Bildirim Modu
                </span>
              </div>

              <form onSubmit={handleSendDirectToCoach} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">İletişim Türü</label>
                  <div className="flex space-x-3">
                    <label className="flex items-center space-x-2 cursor-pointer bg-slate-50 p-2.5 rounded-lg border border-slate-200 flex-1">
                      <input
                        type="radio"
                        name="msgType"
                        value="email"
                        checked={directMsgType === 'email'}
                        onChange={() => setDirectMsgType('email')}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span className="font-bold text-slate-800">E-Posta Bildirimi</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer bg-slate-50 p-2.5 rounded-lg border border-slate-200 flex-1">
                      <input
                        type="radio"
                        name="msgType"
                        value="chat"
                        checked={directMsgType === 'chat'}
                        onChange={() => setDirectMsgType('chat')}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span className="font-bold text-slate-800">Sistem İçi Mesaj</span>
                    </label>
                  </div>
                </div>

                {directMsgType === 'email' && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">E-Posta Konusu</label>
                    <input
                      type="text"
                      required
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      placeholder="Örn: Haftalık Geometri hedefleri ve deneme sonuçları hakkında"
                      className="w-full p-2.5 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mesajınız / Notunuz *</label>
                  <textarea
                    rows={4}
                    required
                    value={directMsgText}
                    onChange={(e) => setDirectMsgText(e.target.value)}
                    placeholder="Eğitim koçunuza iletmek istediğiniz durum, tamamlanan hedefler veya soru detaylarını yazınız..."
                    className="w-full p-3 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-xs transition flex items-center space-x-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>{directMsgType === 'email' ? 'E-Postayı Gönder' : 'Mesajı İlet'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Previous Messages History */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3 flex flex-col">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2 flex items-center space-x-1.5">
                <Clock className="w-4 h-4 text-slate-600" />
                <span>Gönderilen Mesaj Geçmişi ({sentMessagesList.length})</span>
              </h4>

              <div className="space-y-3 overflow-y-auto max-h-[350px] pr-1">
                {sentMessagesList.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-6">Henüz gönderilmiş mesaj bulunmuyor.</p>
                ) : (
                  sentMessagesList.map((m) => (
                    <div key={m.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                      <div className="flex justify-between items-center text-2xs text-slate-500">
                        <span className="font-bold text-blue-700 uppercase">{m.type}</span>
                        <span>{m.timestamp}</span>
                      </div>
                      {m.subject && <div className="font-bold text-slate-900">{m.subject}</div>}
                      <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{m.text}</p>
                      <div className="pt-1 text-right text-2xs text-emerald-600 font-bold flex items-center justify-end space-x-1">
                        <CheckCircle className="w-3 h-3" />
                        <span>Koça Ulaştı</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

