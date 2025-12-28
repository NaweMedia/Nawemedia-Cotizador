import React, { useState, useMemo } from 'react';
import { 
  ShoppingCart, CheckCircle, Info, Layout, Palette, 
  Video, Cpu, Calendar, Search, Trash2, Send, 
  User, Briefcase, ChevronRight, FileText, Check,
  Sparkles, Wand2, BrainCircuit, Loader2, MessageSquare
} from 'lucide-react';

/**
 * CONFIGURACIÓN DE IDENTIDAD VISUAL
 * Tonos: Dorado (Amber), Blanco y Slate Oscuro (Premium Dark)
 */
const THEME = {
  primary: 'amber-500',
  primaryHover: 'amber-600',
  accent: 'orange-400',
  dark: 'slate-950',
  cardBg: 'bg-slate-900/40',
  textMain: 'text-slate-100',
  textMuted: 'text-slate-400',
  bgOverlay: 'bg-slate-950/90 backdrop-blur-sm'
};

const CATALOG_DATA = [
  // BRANDING
  { id: 'logo-base', category: 'Branding', service: 'Diseño de Logo (Base)', description: 'Logo base 1 PNG + 1 vector. 3 revisiones.', price: 30 },
  { id: 'logo-pro', category: 'Branding', service: 'Diseño de Logo (Pro)', description: 'Logo base + PNG + Vector + Ilustraciones HD + 3 animaciones + 3 revisiones.', price: 80 },
  { id: 'logo-premium', category: 'Branding', service: 'Diseño de Logo (Premium)', description: 'Logo base + PNG + Vector + Ilustraciones HD + 3 animaciones + 3 REELS + 3 revisiones.', price: 100 },
  { id: 'avatar-ai', category: 'Branding', service: 'Diseño Avatar AI', description: 'Avatar digital fotorrealista (IA) + dirección + 1 Diseño + revisiones.', price: 25 },
  { id: 'logo-anim', category: 'Branding', service: 'Animación de Logo', description: '1 Animación de logo + 1 revisión.', price: 15 },
  
  // MARKETING
  { id: 'flyer-stat', category: 'Marketing', service: 'Flyer Estático', description: 'Pieza estática para redes + 1 Diseño + 1 revisión.', price: 30 },
  { id: 'flyer-anim', category: 'Marketing', service: 'Flyer Animado', description: 'Flyer motion para redes (estático + video) + 3 revisiones.', price: 45 },
  { id: 'cover-set', category: 'Marketing', service: 'Diseño Cover Set (Base)', description: 'Versión cuadrada 1 PNG + 2 revisiones.', price: 30 },
  { id: 'profiles-pack', category: 'Marketing', service: 'Diseño de Perfiles (Pack)', description: 'IG, SoundCloud, YouTube (banners, fotos, descripción pro) + 1 concepto.', price: 50 },
  { id: 'reel-base', category: 'Marketing', service: 'Reel Promocional (Base)', description: 'Reel editado/armado Animación base 20s + 2 revisiones.', price: 30 },
  { id: 'reel-pro', category: 'Marketing', service: 'Reel Promocional (Pro)', description: 'Reel editado/armado Animación 30s + 2 revisiones.', price: 40 },
  
  // VIDEO & VISUALES
  { id: 'intro-dj', category: 'Video & Visuales', service: 'Video & Intro Musical DJ', description: 'Intro musical/visual breve producción + 3 revisiones.', price: 40 },
  { id: 'backdrop', category: 'Video & Visuales', service: 'Video Backdrop', description: 'Video 2D logo anim + visuales temáticas + Efectos especiales.', price: 60 },
  { id: 'visual-led', category: 'Video & Visuales', service: 'Visual LED Básico', description: 'Logo motion básico | 1 concepto + 1 revisión.', price: 30 },
  { id: 'fiesta-esp', category: 'Video & Visuales', service: 'Visual Fiesta Especial', description: 'Full personalizados temáticos | Videos para toda la noche.', price: 120 },
  
  // IA & OTROS
  { id: 'ai-pack', category: 'IA / Foto', service: 'Pack Fotos y Videos AI', description: 'Generación/edición base | 5 imágenes + 2 revisiones.', price: 35 },
  { id: 'rush-order', category: 'Urgencia', service: 'Entrega Express (24h)', description: 'Prioridad de entrega express para cualquier pedido.', price: 20 },
  
  // MENSUAL
  { id: 'monthly-mng', category: 'Mensual', service: 'Gestión de Redes', description: 'Optimización, publicaciones, campañas y organización.', price: 100 },
  { id: 'monthly-content', category: 'Mensual', service: 'Diseño y Contenido (15-20)', description: 'Flyers motion, edición foto/video para reels (mensual).', price: 500 },
];

const App = () => {
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [clientData, setClientData] = useState({ name: '', company: '', brief: '' });
  const [isSent, setIsSent] = useState(false);
  
  // ESTADOS DE IA (GEMINI)
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // TU API KEY PERSONALIZADA
  const apiKey = "AIzaSyAy-puboyzhFVieQrKLN4PTijueitVac-s"; 

  const toggleItem = (id) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
    setIsSent(false);
  };

  const filteredItems = useMemo(() => {
    return CATALOG_DATA.filter(item => 
      item.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  const totalPrice = useMemo(() => {
    return CATALOG_DATA
      .filter(item => selectedIds.has(item.id))
      .reduce((sum, item) => sum + item.price, 0);
  }, [selectedIds]);

  const categories = [...new Set(CATALOG_DATA.map(item => item.category))];

  // --- Lógica de Integración con Gemini ---
  const callGemini = async (prompt, systemInstruction) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
    const payload = {
      contents: [{ parts: [{ text: prompt }] }],
      systemInstruction: { parts: [{ text: systemInstruction }] }
    };

    const maxRetries = 5;
    for (let i = 0; i < maxRetries; i++) {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('Error en la comunicación con la IA');
        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text;
      } catch (err) {
        if (i === maxRetries - 1) throw err;
        await new Promise(res => setTimeout(res, 1000 * Math.pow(2, i)));
      }
    }
  };

  const handleAiSuggest = async () => {
    if (!clientData.brief) {
      setErrorMsg('Por favor, describe tu proyecto para recibir sugerencias.');
      return;
    }
    setErrorMsg('');
    setAiLoading(true);
    
    const systemPrompt = "Eres un consultor experto de la agencia creativa Nawemedia PRO. Analiza el brief del cliente y recomienda los mejores servicios usando UNICAMENTE los IDs de nuestra lista, separados por comas: " + CATALOG_DATA.map(d => d.id).join(', ');
    
    try {
      const response = await callGemini(`Brief: "${clientData.brief}"`, systemPrompt);
      const suggestedIds = response.split(',').map(s => s.trim());
      const newSelection = new Set();
      suggestedIds.forEach(id => {
        if (CATALOG_DATA.find(item => item.id === id)) newSelection.add(id);
      });
      setSelectedIds(newSelection);
    } catch (err) {
      setErrorMsg('No pudimos conectar con el consultor IA. Intenta de nuevo.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAiStrategy = async () => {
    if (selectedIds.size === 0) {
      setErrorMsg('Selecciona servicios para que la IA diseñe tu estrategia.');
      return;
    }
    setErrorMsg('');
    setAiLoading(true);

    const selectedItems = CATALOG_DATA.filter(item => selectedIds.has(item.id));
    const itemsText = selectedItems.map(i => i.service).join(', ');
    
    const systemPrompt = "Eres el Director Creativo Senior de Nawemedia PRO. Crea una estrategia de marketing audaz y profesional (máximo 150 palabras) basada en los servicios seleccionados. Tono premium y directo.";
    const userPrompt = `Cliente: ${clientData.name}. Empresa: ${clientData.company}. Servicios: ${itemsText}. Contexto: ${clientData.brief || 'Sin detalles'}.`;

    try {
      const strategy = await callGemini(userPrompt, systemPrompt);
      setAiResponse(strategy);
    } catch (err) {
      setErrorMsg('Error al procesar la estrategia creativa.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSendProposal = () => {
    if (selectedIds.size === 0) return;

    const selectedItems = CATALOG_DATA.filter(item => selectedIds.has(item.id));
    const itemsListText = selectedItems.map(item => `- ${item.service} (${item.category}): $${item.price} USD`).join('\n');
    
    const clientName = clientData.name || 'Cliente';
    const clientCompany = clientData.company || 'Empresa';

    const subject = encodeURIComponent(`NUEVA PROPUESTA: ${clientCompany} - ${clientName}`);
    let bodyText = `COTIZACIÓN NAWEMEDIA PRO\n` +
      `===========================\n\n` +
      `CLIENTE: ${clientName}\n` +
      `EMPRESA: ${clientCompany}\n\n` +
      `SERVICIOS SELECCIONADOS:\n` +
      `${itemsListText}\n\n` +
      `INVERSIÓN TOTAL: $${totalPrice} USD\n\n`;

    if (aiResponse) {
      bodyText += `ESTRATEGIA IA:\n${aiResponse}\n\n`;
    }

    bodyText += `Generado desde el Cotizador Dinámico Nawemedia.`;

    window.location.href = `mailto:nawemedia@gmail.com?subject=${subject}&body=${encodeURIComponent(bodyText)}`;
    setIsSent(true);
    setTimeout(() => setIsSent(false), 5000);
  };

  return (
    <div 
      className="min-h-screen font-sans pb-40 relative bg-fixed bg-cover bg-center text-slate-100 selection:bg-amber-500/30"
      style={{ backgroundImage: "url('BG_PRESUPUESTO_LARHO.jpg')" }}
    >
      {/* Overlay oscuro para legibilidad */}
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-[4px] z-0"></div>

      {/* HEADER DINÁMICO */}
      <header className="bg-slate-950/80 backdrop-blur-md text-white shadow-2xl sticky top-0 z-50 border-b border-amber-500/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 group">
            <img 
              src="20250926_2038_Logotipo NAWEMEDIA Mejorado_remix_01k6466qhnfn9r1gwggahncddz.jpg" 
              alt="Logo Nawemedia" 
              className="h-14 w-auto rounded shadow-lg shadow-amber-500/10 group-hover:scale-105 transition-transform"
            />
            <div className="hidden sm:block border-l border-slate-700 pl-4">
              <h1 className="text-xl font-black tracking-tighter uppercase italic leading-none">
                Nawemedia<span className="text-amber-500">PRO</span>
              </h1>
              <p className="text-[10px] text-amber-500/70 tracking-[0.2em] font-bold mt-1 uppercase">Creative Intelligence</p>
            </div>
          </div>

          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <input 
              type="text" placeholder="Buscar servicios o categorías..." 
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 pl-12 pr-4 text-sm focus:ring-2 focus:ring-amber-500/50 transition-all outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-10 relative z-10">
        
        {/* ASISTENTE CREATIVO (IA) */}
        <div className="bg-slate-900/60 backdrop-blur-xl rounded-[2.5rem] p-8 mb-12 shadow-2xl border border-amber-500/10">
          <div className="flex items-center gap-3 mb-6">
            <Sparkles className="text-amber-500 animate-pulse" />
            <h2 className="text-lg font-black uppercase tracking-widest text-white italic">Asistente Inteligente Nawemedia</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 ml-1 uppercase">Tu Nombre</label>
                  <input 
                    type="text" placeholder="Ej. Juan Pérez"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-amber-500/50 outline-none"
                    value={clientData.name}
                    onChange={e => setClientData({...clientData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 ml-1 uppercase">Tu Empresa</label>
                  <input 
                    type="text" placeholder="Ej. Mi Marca"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-amber-500/50 outline-none"
                    value={clientData.company}
                    onChange={e => setClientData({...clientData, company: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 ml-1 uppercase">¿Cuál es tu objetivo?</label>
                <textarea 
                  placeholder="Ej: Necesito renovar mi marca y crear contenido para reels que atraiga clientes..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm min-h-[110px] outline-none focus:border-amber-500/50 transition-all resize-none"
                  value={clientData.brief}
                  onChange={e => setClientData({...clientData, brief: e.target.value})}
                />
              </div>
              
              <div className="flex flex-wrap gap-4 pt-2">
                <button 
                  onClick={handleAiSuggest} disabled={aiLoading}
                  className="flex-1 min-w-[140px] bg-slate-800 hover:bg-slate-700 text-amber-500 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all border border-amber-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {aiLoading ? <Loader2 className="animate-spin w-4 h-4" /> : <Wand2 className="w-4 h-4" />}
                  Sugerir Packs ✨
                </button>
                <button 
                  onClick={handleAiStrategy} disabled={aiLoading || selectedIds.size === 0}
                  className="flex-1 min-w-[140px] bg-amber-500 hover:bg-amber-400 text-slate-950 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all disabled:opacity-50 shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
                >
                  {aiLoading ? <Loader2 className="animate-spin w-4 h-4 text-slate-950" /> : <BrainCircuit className="w-4 h-4" />}
                  Crear Estrategia ✨
                </button>
              </div>
              {errorMsg && <p className="text-red-400 text-[10px] font-black uppercase tracking-widest bg-red-900/10 p-2 rounded-lg inline-block">{errorMsg}</p>}
            </div>

            <div className="bg-slate-950/60 rounded-[2rem] p-6 border border-slate-800 flex flex-col h-full min-h-[220px]">
              <div className="flex items-center gap-2 mb-4 text-amber-500/40 uppercase text-[10px] font-black tracking-[0.2em] border-b border-slate-800 pb-2">
                <MessageSquare size={14} /> Respuesta Creativa IA
              </div>
              <div className="flex-1 flex flex-col justify-center">
                {aiResponse ? (
                  <p className="text-sm text-slate-300 italic leading-relaxed animate-in fade-in slide-in-from-bottom-2 duration-700">
                    "{aiResponse}"
                  </p>
                ) : (
                  <div className="text-center px-6">
                    <p className="text-xs text-slate-600 italic">
                      {aiLoading ? "Analizando el mercado y tu brief..." : "Describe tu visión para recibir una propuesta estratégica basada en los servicios seleccionados."}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* CATÁLOGO POR CATEGORÍAS */}
        {categories.map(category => {
          const items = filteredItems.filter(item => item.category === category);
          if (items.length === 0) return null;

          return (
            <section key={category} className="mb-20">
              <div className="flex items-center gap-4 mb-10">
                <div className="h-[1px] w-12 bg-amber-500/50"></div>
                <h2 className="text-xl font-black uppercase tracking-[0.5em] text-slate-100 italic">
                  {category}
                </h2>
                <div className="h-[1px] flex-1 bg-slate-800/30"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {items.map((item) => {
                  const isSelected = selectedIds.has(item.id);
                  return (
                    <div 
                      key={item.id} onClick={() => toggleItem(item.id)}
                      className={`group relative cursor-pointer rounded-[2.5rem] border p-8 transition-all duration-500 bg-slate-900/40 backdrop-blur-md overflow-hidden ${
                        isSelected 
                          ? 'border-amber-500 shadow-[0_0_40px_rgba(245,158,11,0.15)] -translate-y-2 ring-1 ring-amber-500/20 bg-slate-900/60' 
                          : 'border-slate-800 hover:border-amber-500/40 hover:shadow-2xl hover:bg-slate-900/60 hover:-translate-y-1'
                      }`}
                    >
                      {/* Efecto decorativo en selección */}
                      <div className={`absolute -right-12 -top-12 w-32 h-32 rounded-full transition-all duration-700 ${isSelected ? 'bg-amber-500/10 scale-150' : 'bg-transparent scale-0'}`}></div>

                      {/* Icono Check */}
                      {isSelected && (
                        <div className="absolute top-6 right-6 text-amber-500">
                          <CheckCircle className="w-6 h-6 animate-pulse" />
                        </div>
                      )}

                      <div className="relative z-10">
                        <div className="mb-4">
                          <h3 className={`font-black text-xl leading-tight transition-colors ${isSelected ? 'text-amber-500' : 'text-slate-100'}`}>
                            {item.service}
                          </h3>
                        </div>
                        
                        <p className="text-sm text-slate-400 mb-8 leading-relaxed line-clamp-3 min-h-[3.2rem]">
                          {item.description}
                        </p>
                        
                        <div className="flex justify-between items-end border-t border-slate-800/40 pt-6">
                          <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 italic">Inversión Base</p>
                            <p className="text-3xl font-black text-slate-100 tracking-tighter">
                              <span className="text-amber-500 text-lg mr-1">$</span>
                              {item.price}
                              <span className="text-xs font-bold text-slate-500 ml-1 uppercase">usd</span>
                            </p>
                          </div>
                          
                          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-500 ${isSelected ? 'bg-amber-500 text-slate-950 rotate-90 shadow-xl shadow-amber-500/30' : 'bg-slate-800 text-slate-500'}`}>
                            <ChevronRight className="w-5 h-5" />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </main>

      {/* BARRA INFERIOR - TOTAL Y ENVÍO */}
      <footer className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[92%] max-w-5xl z-50">
        <div className="bg-slate-950/90 backdrop-blur-3xl rounded-[2.5rem] p-6 shadow-[0_35px_80px_-15px_rgba(0,0,0,0.9)] border border-amber-500/30 text-white flex flex-col md:flex-row items-center justify-between gap-8 ring-1 ring-white/5">
          
          <div className="flex items-center gap-8">
            <div className={`w-16 h-16 rounded-[1.6rem] flex items-center justify-center transition-all duration-700 ${selectedIds.size > 0 ? 'bg-amber-500 text-slate-950 rotate-12 scale-110 shadow-2xl shadow-amber-500/30' : 'bg-slate-900 text-slate-600 border border-slate-800'}`}>
              <ShoppingCart className="w-8 h-8" />
            </div>
            <div>
              <p className="text-[10px] font-black text-amber-500 uppercase tracking-[0.4em] mb-1 italic">Presupuesto Estimado</p>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black tracking-tighter text-white">${totalPrice}</span>
                <span className="text-lg font-bold text-amber-500 uppercase">USD</span>
              </div>
            </div>
          </div>

          <div className="flex gap-4 w-full md:w-auto">
            <button 
              onClick={() => { setSelectedIds(new Set()); setAiResponse(null); setIsSent(false); }}
              className="flex items-center justify-center gap-2 px-8 py-4 text-[10px] font-black text-slate-500 hover:text-amber-500 transition-all uppercase tracking-widest"
            >
              <Trash2 className="w-4 h-4" /> Limpiar
            </button>
            <button 
              onClick={handleSendProposal}
              disabled={selectedIds.size === 0}
              className={`flex-1 md:flex-none flex items-center justify-center gap-4 px-12 py-5 rounded-[1.4rem] text-sm font-black transition-all shadow-2xl uppercase tracking-[0.2em] ${
                selectedIds.size > 0 
                  ? isSent ? 'bg-green-600 text-white shadow-green-500/20' : 'bg-amber-500 text-slate-950 hover:bg-amber-400 hover:scale-[1.03] active:scale-95 shadow-amber-500/20' 
                  : 'bg-slate-900 text-slate-600 cursor-not-allowed border border-slate-800'
              }`}
            >
              {isSent ? <Check className="w-5 h-5 animate-in zoom-in" /> : <FileText className="w-5 h-5" />}
              {selectedIds.size > 0 ? (isSent ? 'Correo Abierto' : 'Generar Propuesta') : 'Elegir servicios'}
            </button>
          </div>

        </div>
      </footer>
    </div>
  );
};

export default App;