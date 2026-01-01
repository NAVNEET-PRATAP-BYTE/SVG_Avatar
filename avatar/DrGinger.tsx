import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Volume2, MessageSquare, ShieldCheck, Sparkles, Loader2, HeartPulse, Activity } from 'lucide-react';
import { Avatar } from './Avatar';
import { decode, decodeAudioData, synthesizeSpeech, generateEnglishResponse } from './AudioEngine';

export const DrGinger: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [intensity, setIntensity] = useState(0);
  const [history, setHistory] = useState<{ role: 'user' | 'ai', text: string }[]>([]);
  const [error, setError] = useState<string | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const initAudio = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      analyserRef.current.connect(audioContextRef.current.destination);
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
  }, []);

  const updateIntensity = useCallback(() => {
    if (!analyserRef.current || !isSpeaking) {
      setIntensity(0);
      return;
    }
    
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);
    
    const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
    setIntensity(Math.min(average / 75, 1));
    
    animationFrameRef.current = requestAnimationFrame(updateIntensity);
  }, [isSpeaking]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || isProcessing || isSpeaking) return;

    const userQuery = inputText.trim();
    setInputText('');
    // Fix: Explicitly type the history item role to avoid literal type widening from 'user' to string
    setHistory(prev => [...prev, { role: 'user' as const, text: userQuery }].slice(-10));
    setIsProcessing(true);
    setError(null);
    initAudio();

    try {
      // 1. Logic: Text Reasoning (English Only)
      const aiText = await generateEnglishResponse(userQuery);
      
      // 2. Logic: Voice Synthesis (Ladies Voice)
      const base64Audio = await synthesizeSpeech(aiText);
      
      if (audioContextRef.current && analyserRef.current) {
        const audioBuffer = await decodeAudioData(
          decode(base64Audio),
          audioContextRef.current,
          24000,
          1
        );

        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(analyserRef.current);
        
        // Fix: Explicitly type the history item role to avoid literal type widening from 'ai' to string
        setHistory(prev => [...prev, { role: 'ai' as const, text: aiText }].slice(-10));
        
        setIsSpeaking(true);
        setIsProcessing(false);
        source.start(0);
        
        source.onended = () => {
          setIsSpeaking(false);
          setIntensity(0);
          if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        };

        updateIntensity();
      }
    } catch (err: any) {
      console.error('Avatar Logic Error:', err);
      setError('Connection timeout or API key error.');
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    if (isSpeaking) updateIntensity();
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isSpeaking, updateIntensity]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center p-4 md:p-8 overflow-hidden font-sans">
      {/* Background Ambience */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-purple-200/20 rounded-full blur-[160px] animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-rose-200/20 rounded-full blur-[160px]"></div>
      </div>

      <header className="w-full max-w-6xl flex items-center justify-between mb-10">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-gradient-to-tr from-purple-600 to-rose-500 rounded-[22px] shadow-2xl shadow-purple-200 ring-4 ring-white">
            <HeartPulse className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight leading-none flex items-center gap-2">
              Dr. Ginger
              <span className="text-xs bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">v2.5</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1.5 font-bold uppercase tracking-widest flex items-center gap-2">
              <Activity className="w-3.5 h-3.5" />
              Neural Interface Active
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden md:flex flex-col items-end">
             <div className="flex items-center gap-2.5">
                <div className={`w-3 h-3 rounded-full ${isSpeaking ? 'bg-rose-500 animate-ping' : isProcessing ? 'bg-purple-500 animate-pulse' : 'bg-slate-300'}`} />
                <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">
                  {isSpeaking ? 'Speaking' : isProcessing ? 'Thinking' : 'Awaiting Input'}
                </span>
             </div>
             <span className="text-[10px] text-slate-400 font-mono mt-1 font-bold">KORE-FEMALE-ENG</span>
          </div>
        </div>
      </header>

      <main className="w-full max-w-6xl grid lg:grid-cols-2 gap-12 items-start">
        {/* Visual Folder Component */}
        <div className="flex flex-col gap-10">
          <Avatar intensity={intensity} isThinking={isProcessing} />
          
          
          <div className="bg-white p-10 rounded-[48px] border border-slate-200 shadow-2xl shadow-purple-100/40">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3">
                <Volume2 className="w-5 h-5 text-rose-500" />
                Text Input
              </h2>
              {error && <span className="text-[10px] bg-rose-50 text-rose-600 px-4 py-1.5 rounded-full border border-rose-100 font-black uppercase tracking-widest">{error}</span>}
            </div>
            
            <form onSubmit={handleSendMessage} className="relative">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                placeholder="How can I help you today?"
                className="w-full bg-slate-50/50 border-2 border-slate-100 rounded-[32px] p-8 pr-20 text-slate-800 placeholder:text-slate-300 focus:outline-none focus:border-purple-400/50 focus:ring-4 focus:ring-purple-50 transition-all resize-none h-44 text-xl font-medium leading-relaxed"
                disabled={isProcessing || isSpeaking}
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isProcessing || isSpeaking}
                className={`absolute bottom-8 right-8 p-5 rounded-2xl transition-all duration-300 ${
                  !inputText.trim() || isProcessing || isSpeaking 
                    ? 'bg-slate-100 text-slate-300' 
                    : 'bg-gradient-to-tr from-purple-600 to-rose-500 text-white shadow-xl shadow-rose-200 hover:scale-105 active:scale-95'
                }`}
              >
                {isProcessing ? <Loader2 className="w-7 h-7 animate-spin" /> : <Send className="w-7 h-7" />}
              </button>
            </form>

            <div className="mt-10 pt-8 border-t border-slate-50 grid grid-cols-2 gap-6">
              <div className="flex items-center gap-5 bg-slate-50/50 p-5 rounded-[24px] border border-slate-100/50">
                <div className="p-2 bg-purple-100 rounded-xl"><ShieldCheck className="w-6 h-6 text-purple-600" /></div>
                <div className="text-[11px] leading-tight">
                  <span className="font-black block text-slate-900 uppercase tracking-widest mb-1">Safety First</span>
                  English Medical Guide
                </div>
              </div>
              <div className="flex items-center gap-5 bg-slate-50/50 p-5 rounded-[24px] border border-slate-100/50">
                <div className="p-2 bg-rose-100 rounded-xl"><Sparkles className="w-6 h-6 text-rose-600" /></div>
                <div className="text-[11px] leading-tight">
                  <span className="font-black block text-slate-900 uppercase tracking-widest mb-1">Voice Core</span>
                  Neural Ladies Sync
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Logic & History Folder Component */}
        <div className="bg-white rounded-[48px] border border-slate-200 shadow-2xl shadow-purple-100/40 flex flex-col h-[780px] overflow-hidden">
          <div className="p-10 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
            <h2 className="font-black text-slate-800 text-xs uppercase tracking-[0.3em] flex items-center gap-4">
              <Activity className="w-4 h-4 text-rose-500" />
              Interaction Feed
            </h2>
            <div className="flex gap-2">
              {[1, 2, 3].map(i => <div key={i} className="w-2 h-2 rounded-full bg-slate-200" />)}
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-10 space-y-10 scroll-smooth">
            {history.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-10 space-y-8">
                <div className="w-28 h-28 bg-gradient-to-br from-purple-50 to-rose-50 rounded-[40px] flex items-center justify-center border border-purple-100 shadow-sm relative">
                  <MessageSquare className="w-14 h-14 text-purple-200" />
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg border border-purple-50 font-black text-purple-600 text-xs">?</div>
                </div>
                <div>
                  <h3 className="text-slate-900 font-black text-2xl tracking-tight">System Ready</h3>
                  <p className="text-slate-400 text-base mt-3 max-w-[320px] font-medium leading-relaxed">
                    Awaiting your first query. Dr. Ginger will respond with a synthesized English voice.
                  </p>
                </div>
              </div>
            ) : (
              history.map((item, idx) => (
                <div key={idx} className={`flex flex-col ${item.role === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-6 duration-700`}>
                  <div className={`text-[10px] font-black uppercase tracking-[0.2em] mb-3 flex items-center gap-2 ${item.role === 'user' ? 'text-purple-500' : 'text-slate-300'}`}>
                    {item.role === 'user' ? <Activity className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                    {item.role === 'user' ? 'Transmission' : 'Vocalized Output'}
                  </div>
                  <div className={`px-8 py-6 rounded-[36px] max-w-[90%] text-lg leading-relaxed shadow-sm transition-all hover:shadow-md ${
                    item.role === 'user' 
                      ? 'bg-gradient-to-br from-purple-700 to-rose-600 text-white font-semibold' 
                      : 'bg-slate-50 text-slate-700 border border-slate-100'
                  }`}>
                    {item.text}
                  </div>
                </div>
              ))
            )}
            
            {(isSpeaking || isProcessing) && (
              <div className="flex items-center gap-5 p-6 bg-purple-50/50 border border-purple-100 rounded-[36px] shadow-sm animate-pulse">
                <div className="relative flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-purple-500"></span>
                </div>
                <span className="text-[11px] font-black text-purple-700 uppercase tracking-widest font-mono">
                  {isProcessing ? 'Thinking...' : 'Voicing...'}
                </span>
              </div>
            )}
          </div>

          <div className="p-8 bg-slate-50/50 border-t border-slate-100 text-center">
            <div className="inline-flex items-center gap-6 text-[11px] text-slate-400 font-black uppercase tracking-widest">
              <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-purple-400"></div> PCM-24k</span>
              <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-rose-400"></div> Kore-Engine</span>
              <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-400"></div> Sync-Active</span>
            </div>
          </div>
        </div>
      </main>
      
      <footer className="mt-12 text-slate-300 text-[10px] font-black uppercase tracking-[0.5em] opacity-80 hover:opacity-100 transition-opacity flex items-center gap-4">
        <span>© 2024 Neural Assistant Interface</span>
        <div className="w-1.5 h-1.5 rounded-full bg-slate-200"></div>
        <span>Powered by Gemini 3 Flash</span>
      </footer>
    </div>
  );
};
