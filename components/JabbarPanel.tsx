
import React from 'react';
import { Application } from '../types';

interface JabbarPanelProps {
  applications: Application[];
  onUpdateStatus: (id: string, status: 'approved' | 'rejected') => void;
}

const JabbarPanel: React.FC<JabbarPanelProps> = ({ applications, onUpdateStatus }) => {
  return (
    <div className="max-w-6xl mx-auto animate-fade">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
        <div>
          <h1 className="text-4xl font-bold font-heading mb-2">Панель управления <span className="text-sky-400">Джаббара</span></h1>
          <p className="text-slate-400">Здесь отображаются все кандидаты в Саня Тим.</p>
        </div>
        <div className="bg-sky-500/10 border border-sky-500/20 px-6 py-3 rounded-2xl flex items-center space-x-3">
          <span className="text-sky-400 font-bold text-2xl">{applications.length}</span>
          <span className="text-slate-400 text-sm uppercase tracking-widest font-bold">Всего заявок</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {applications.length === 0 ? (
          <div className="glass p-24 text-center rounded-[3rem]">
            <p className="text-slate-500 text-xl font-light italic">Пока никто не рискнул подать заявку...</p>
          </div>
        ) : (
          applications.map(app => (
            <div key={app.id} className={`glass overflow-hidden rounded-[2.5rem] border-l-8 transition-all hover:scale-[1.01] ${
              app.status === 'approved' ? 'border-l-green-500' : 
              app.status === 'rejected' ? 'border-l-red-500' : 'border-l-sky-500'
            }`}>
              <div className="p-8 md:p-10 flex flex-col lg:flex-row gap-10">
                <div className="flex-grow space-y-6">
                  <div className="flex items-center space-x-5">
                    <div className="w-16 h-16 bg-gradient-to-br from-sky-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-xl shadow-sky-500/20">
                      {app.firstName[0]}{app.lastName[0]}
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold">{app.firstName} {app.lastName}</h3>
                      <p className="text-slate-400 flex items-center space-x-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                        <span>{app.email}</span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white/5 p-6 rounded-3xl">
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-sky-500 uppercase tracking-widest">Навыки</span>
                      <p className="text-slate-200 font-medium leading-relaxed">{app.skills}</p>
                    </div>
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-sky-500 uppercase tracking-widest">Причина</span>
                      <p className="text-slate-300 italic leading-relaxed">"{app.reason}"</p>
                    </div>
                  </div>
                </div>

                <div className="lg:w-64 flex flex-col gap-3 justify-center">
                  <button 
                    onClick={() => onUpdateStatus(app.id, 'approved')}
                    className={`w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center space-x-2 ${
                      app.status === 'approved' ? 'bg-green-500 text-white' : 'bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white'
                    }`}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                    <span>Одобрить</span>
                  </button>
                  <button 
                    onClick={() => onUpdateStatus(app.id, 'rejected')}
                    className={`w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center space-x-2 ${
                      app.status === 'rejected' ? 'bg-red-500 text-white' : 'bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white'
                    }`}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    <span>Отклонить</span>
                  </button>
                  <a 
                    href={`mailto:${app.email}?subject=Ответ по Sanya Team&body=Привет, ${app.firstName}! Твоя заявка рассмотрена.`}
                    className="w-full py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all flex items-center justify-center space-x-2 border border-white/5"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                    <span>Ответить</span>
                  </a>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default JabbarPanel;
