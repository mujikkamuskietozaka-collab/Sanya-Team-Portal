
import React, { useState } from 'react';
import { Application } from '../types';

interface FormProps {
  onAdd: (app: Application) => void;
}

const Form: React.FC<FormProps> = ({ onAdd }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    skills: '',
    reason: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const newApp: Application = {
      id: Math.random().toString(36).substr(2, 9),
      ...formData,
      status: 'pending',
      submittedAt: new Date().toISOString()
    };

    try {
      // Сохраняем в Firestore и отправляем уведомление через наш бэкенд
      await onAdd(formData);

      setSubmitted(true);
    } catch (err) {
      console.error("Ошибка при отправке:", err);
      alert("Произошла ошибка при отправке заявки. Пожалуйста, попробуй еще раз.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto glass p-12 rounded-[2.5rem] text-center animate-fade border-t-4 border-t-sky-500">
        <div className="w-24 h-24 bg-sky-500/20 text-sky-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
          </svg>
        </div>
        <h2 className="text-3xl font-bold mb-4 font-heading tracking-tight text-white">Готово!</h2>
        <p className="text-slate-400 text-lg leading-relaxed mb-8">
          Твоя анкета отправлена на рассмотрение. Джаббар изучит её в ближайшее время.
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="btn-primary w-full py-4 rounded-2xl font-bold text-white shadow-lg"
        >
          Вернуться на главную
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade">
      <div className="text-center mb-16">
        <div className="inline-block px-4 py-1.5 mb-6 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-bold uppercase tracking-widest">
          Recruitment Open
        </div>
        <h1 className="text-6xl md:text-8xl font-bold mb-6 font-heading tracking-tighter italic">
          SANYA <span className="gradient-text">TEAM</span>
        </h1>
        <p className="text-slate-400 text-xl max-w-2xl mx-auto font-light leading-relaxed">
          Заполни анкету ниже. Все данные будут переданы лично Джаббару для принятия решения.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass p-8 md:p-14 rounded-[3rem] space-y-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-sky-500 to-indigo-600"></div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-sky-500 uppercase tracking-[0.2em] ml-1">Имя</label>
            <input 
              required
              disabled={isSubmitting}
              type="text"
              placeholder="Иван"
              className="input-field w-full rounded-2xl px-6 py-4 text-white placeholder:text-slate-600 disabled:opacity-50"
              value={formData.firstName}
              onChange={e => setFormData({...formData, firstName: e.target.value})}
            />
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-sky-500 uppercase tracking-[0.2em] ml-1">Фамилия</label>
            <input 
              required
              disabled={isSubmitting}
              type="text"
              placeholder="Иванов"
              className="input-field w-full rounded-2xl px-6 py-4 text-white placeholder:text-slate-600 disabled:opacity-50"
              value={formData.lastName}
              onChange={e => setFormData({...formData, lastName: e.target.value})}
            />
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-[10px] font-bold text-sky-500 uppercase tracking-[0.2em] ml-1">Контактный Email</label>
          <input 
            required
            disabled={isSubmitting}
            type="email"
            placeholder="example@mail.com"
            className="input-field w-full rounded-2xl px-6 py-4 text-white placeholder:text-slate-600 disabled:opacity-50"
            value={formData.email}
            onChange={e => setFormData({...formData, email: e.target.value})}
          />
        </div>

        <div className="space-y-3">
          <label className="text-[10px] font-bold text-sky-500 uppercase tracking-[0.2em] ml-1">Твои сильные стороны</label>
          <input 
            required
            disabled={isSubmitting}
            type="text"
            placeholder="Монтаж, дизайн, кодинг..."
            className="input-field w-full rounded-2xl px-6 py-4 text-white placeholder:text-slate-600 disabled:opacity-50"
            value={formData.skills}
            onChange={e => setFormData({...formData, skills: e.target.value})}
          />
        </div>

        <div className="space-y-3">
          <label className="text-[10px] font-bold text-sky-500 uppercase tracking-[0.2em] ml-1">Почему мы должны взять тебя?</label>
          <textarea 
            required
            disabled={isSubmitting}
            rows={5}
            placeholder="Расскажи о себе так, чтобы Джаббар не смог отказать..."
            className="input-field w-full rounded-2xl px-6 py-4 text-white resize-none placeholder:text-slate-600 disabled:opacity-50"
            value={formData.reason}
            onChange={e => setFormData({...formData, reason: e.target.value})}
          />
        </div>

        <button 
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full py-6 rounded-2xl font-bold text-xl shadow-2xl flex items-center justify-center space-x-3 text-white disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
              <span>Отправка данных...</span>
            </>
          ) : (
            <>
              <span>ПОДАТЬ ЗАЯВКУ</span>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path>
              </svg>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default Form;
