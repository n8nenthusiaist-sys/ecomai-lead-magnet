import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  ArrowRight, 
  CheckCircle, 
  Download, 
  Bot, 
  BarChart, 
  Mic, 
  Calendar,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  X,
  Phone,
  Zap,
  MessageSquare,
  TrendingUp,
  Users,
  Globe,
  Briefcase,
  Target,
  DollarSign,
  Info,
  Mail,
  Star,
  Quote,
  Image as ImageIcon,
  Sparkles,
  Loader2,
  Lock,
  FileText
} from 'lucide-react';

// --- Constants ---
const CALENDLY_LINK = "https://calendly.com/n8nenthusiaist/dominik-jakubowsk";
const WEBHOOK_URL = "https://n8n.northlynx.online/webhook/ae1b7b84-3519-4a34-af4e-0a822168d4bd";

// --- Components ---

// 0. Exit Intent Popup
interface PopupProps {
  isOpen: boolean;
  onClose: () => void;
  onCtaClick: () => void;
}

const ExitIntentPopup: React.FC<PopupProps> = ({ isOpen, onClose, onCtaClick }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl relative border-2 border-brand-100 transform scale-100 animate-in zoom-in-95 duration-200">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-full transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
        
        <div className="text-center pt-2">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-brand-50 text-brand-600 rounded-full mb-5 ring-4 ring-brand-50">
            <Download className="h-7 w-7" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mb-2 leading-tight">
            Wait! Don't leave empty-handed.
          </h3>
          <p className="text-slate-600 mb-6 text-lg">
            Get the exact <span className="font-bold text-slate-800">"Selsa" Framework</span> to double your leads before you go.
          </p>
          
          <button
            onClick={onCtaClick}
            className="w-full inline-flex items-center justify-center rounded-xl bg-brand-600 px-6 py-4 text-base font-bold text-white shadow-lg hover:bg-brand-700 transition-all mb-4 hover:scale-[1.02] active:scale-[0.98]"
          >
            Get The Free Guide Now
          </button>
          
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink-0 mx-4 text-slate-400 text-xs uppercase font-bold">OR</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          <a
             href={CALENDLY_LINK}
             target="_blank"
             rel="noopener noreferrer"
             className="w-full inline-flex items-center justify-center rounded-xl border-2 border-emerald-500 text-emerald-700 px-6 py-3 text-base font-bold hover:bg-emerald-50 transition-all"
          >
            Book Free Implementation Call
          </a>
        </div>
      </div>
    </div>
  );
};

// 0.5 Success Popup (AI Powered)
interface SuccessPopupProps {
  isOpen: boolean;
  onClose: () => void;
  data: Record<string, any> | null;
  webhookContent: string | null;
  useFallback: boolean;
}

const SuccessPopup: React.FC<SuccessPopupProps> = ({ isOpen, onClose, data, webhookContent, useFallback }) => {
  const [loading, setLoading] = useState(true);
  const [aiContent, setAiContent] = useState<string>("");
  const [loadingStage, setLoadingStage] = useState(0);
  const generatedRef = useRef(false);

  const loadingMessages = [
    `Analyzing ${data?.industry || 'Market'} Landscape...`,
    "Identifying inefficient workflows...",
    "Designing automated lead routing architecture...",
    "Selecting optimal LLM models (GPT-4o vs Claude 3.5)...",
    "Finalizing your custom implementation plan..."
  ];

  // Reset state when popup opens
  useEffect(() => {
    if (isOpen) {
      if (!webhookContent && !aiContent && !useFallback) {
        setLoading(true);
        setLoadingStage(0);
        generatedRef.current = false;
        setAiContent("");
      }
    }
  }, [isOpen]); // Only run on open toggle

  // Handle Logic: Webhook vs Fallback
  useEffect(() => {
    if (!isOpen) return;

    if (webhookContent && !generatedRef.current) {
        // If we have webhook content, use AI to format it nicely
        generatedRef.current = true;
        formatWebhookContent(webhookContent);
    } else if (useFallback && data && !generatedRef.current) {
        // Fallback: Generate content from scratch using local form data
        generatedRef.current = true;
        generateCustomGuide();
    }
  }, [isOpen, webhookContent, useFallback, data]);

  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
        setLoadingStage((prev) => (prev + 1) % loadingMessages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [loading, loadingMessages.length]);

  const formatWebhookContent = async (rawText: string) => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `
            Act as a professional UI designer and AI consultant.
            I have received raw analysis data from a backend system regarding a client's e-commerce business.
            
            Raw Data:
            "${rawText}"
            
            Please format this information into a stunning, easy-to-read HTML report.
            
            Formatting Rules:
            - Use <h3> for main section headers (Make them Big and Bold).
            - Use <p> for descriptive text.
            - Use <ul> and <li> for lists (Tech Stack, Action Items).
            - Use <strong> for key metrics or important points.
            - Do NOT use Markdown (no \`\`\`). Return only raw HTML.
            - Organize it logically (e.g., Executive Summary, Strategic Analysis, Implementation Plan).
            - Keep the tone professional, authoritative, and encouraging.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        setAiContent(response.text);
        setLoading(false);
    } catch (error) {
        console.error("Formatting failed:", error);
        // Fallback to displaying raw content if AI formatting fails
        setAiContent(`<h3>Analysis Report</h3><div class="whitespace-pre-wrap">${rawText}</div>`);
        setLoading(false);
    }
  };

  const generateCustomGuide = async () => {
    if (!data) return;

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      // Prompt gemini-2.5-flash to generate the strategy
      const prompt = `
        Act as a senior AI automation consultant. Create a custom implementation strategy for a client with these details:
        
        Client Name: ${data.firstName}
        Industry: ${data.industry}
        Budget: ${data.budget}
        Desired Outcome: ${data.outcome}
        Business Challenges/Inefficiencies: ${data.moreInfo}

        Generate a concise, high-impact "AI Blueprint" in HTML format.
        
        Formatting Rules:
        - Use <h3> tags for section headers.
        - Use <ul> and <li> tags for ALL lists (Tech Stack, Steps) to ensure they are easy to read.
        - Use <strong> tags to highlight key tools or metrics.
        - Use <p> tags for paragraphs.
        - Do NOT use markdown code blocks or backticks.
        
        Structure:
        1. <h3>Strategic Analysis</h3> (Analysis of their industry and specific challenges)
        2. <h3>Recommended Tech Stack</h3> (Bulleted list of specific tools fitting their budget)
        3. <h3>3-Step Implementation Plan</h3> (Bulleted list of actionable steps)

        Tone: Professional, authoritative, and encouraging. Total length approx 300 words.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      setAiContent(response.text);
      setLoading(false);
    } catch (error) {
      console.error("AI Generation failed:", error);
      setAiContent(`
        <h3>Optimization Strategy Ready</h3>
        <p>We have successfully analyzed your profile for the <strong>${data.industry}</strong> industry.</p>
        <p>Based on your goal to <strong>${data.outcome}</strong>, we have prepared a standard blueprint for you.</p>
        <p>Please check the full guide below or book a call for the custom breakdown.</p>
      `);
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    const element = document.getElementById('ai-report-content');
    if (!element || !(window as any).html2pdf) return;
    
    const opt = {
      margin:       [0.5, 0.5],
      filename:     `AI_Blueprint_${data?.industry || 'Custom'}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    (window as any).html2pdf().set(opt).from(element).save();
  };

  const handleDownloadDOC = () => {
    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' "+
            "xmlns:w='urn:schemas-microsoft-com:office:word' "+
            "xmlns='http://www.w3.org/TR/REC-html40'>"+
            "<head><meta charset='utf-8'><title>Export HTML to Word Document with JavaScript</title></head><body>";
    const footer = "</body></html>";
    const sourceHTML = header + aiContent + footer;
    
    const blob = new Blob(['\ufeff', sourceHTML], {
        type: 'application/msword'
    });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AI_Blueprint_${data?.industry || 'Custom'}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl relative border border-slate-100 transform scale-100 animate-in zoom-in-95 duration-300 my-8 flex flex-col max-h-[90vh]">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-full transition-colors z-10"
        >
          <X className="h-5 w-5" />
        </button>
        
        <div className="p-8 overflow-y-auto custom-scrollbar">
          {loading ? (
            <div className="py-20 text-center flex flex-col items-center justify-center min-h-[400px]">
               <div className="relative mb-8">
                 <div className="absolute inset-0 bg-brand-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
                 <Loader2 className="h-20 w-20 text-brand-600 animate-spin relative z-10" />
               </div>
               
               <h3 className="text-2xl font-bold text-slate-900 mb-4 animate-pulse transition-all duration-500 min-h-[64px] flex items-center justify-center">
                  {loadingMessages[loadingStage]}
               </h3>
               
               <div className="w-64 h-1.5 bg-slate-100 rounded-full overflow-hidden mb-8">
                  <div className="h-full bg-brand-500 animate-[pulse_1s_ease-in-out_infinite] w-full"></div>
               </div>

               <div className="bg-blue-50 text-blue-800 px-4 py-3 rounded-lg text-sm border border-blue-100 max-w-xs mx-auto">
                 <p className="font-bold mb-1">Please keep this window open.</p>
                 <p className="opacity-80">Generating your custom plan may take a minute.</p>
               </div>
            </div>
          ) : (
            <div className="animate-in slide-in-from-bottom-4 duration-500">
               <div className="flex items-center gap-4 mb-6 border-b border-slate-100 pb-6">
                  <div className="p-4 bg-emerald-100 text-emerald-600 rounded-full shadow-sm ring-4 ring-emerald-50">
                      <Sparkles className="h-8 w-8" />
                  </div>
                  <div>
                      <div className="text-sm font-bold text-emerald-600 uppercase tracking-wider mb-1">Analysis Complete</div>
                      <h3 className="text-2xl font-extrabold text-slate-900 leading-tight">
                        Your Custom AI Blueprint
                      </h3>
                  </div>
               </div>

               {/* Download Options */}
               <div className="flex flex-col sm:flex-row gap-3 mb-8">
                   <button 
                     onClick={handleDownloadPDF} 
                     className="flex-1 flex items-center justify-center gap-2 bg-slate-800 text-white px-4 py-3 rounded-xl font-bold hover:bg-slate-700 transition-all shadow-md active:scale-95"
                   >
                     <Download className="h-4 w-4" /> Download PDF
                   </button>
                   <button 
                     onClick={handleDownloadDOC} 
                     className="flex-1 flex items-center justify-center gap-2 bg-slate-100 text-slate-700 border border-slate-200 px-4 py-3 rounded-xl font-bold hover:bg-slate-200 transition-all active:scale-95"
                   >
                     <FileText className="h-4 w-4" /> Download DOC
                   </button>
               </div>

               <div 
                 id="ai-report-content"
                 className="prose prose-slate prose-h3:text-xl prose-h3:font-bold prose-h3:text-slate-900 prose-h3:mt-6 prose-h3:mb-3 prose-p:text-slate-600 prose-li:text-slate-600 prose-ul:list-disc prose-ul:pl-5 prose-ul:space-y-1 prose-li:marker:text-emerald-500 mb-8 bg-slate-50/50 p-8 rounded-xl border border-slate-100"
                 dangerouslySetInnerHTML={{ __html: aiContent }}
               />

               <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-xl p-8 text-center shadow-xl relative overflow-hidden group">
                   <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 via-brand-500 to-purple-500"></div>
                   <div className="absolute -right-10 -top-10 w-32 h-32 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-all"></div>
                   
                   <h4 className="font-bold text-2xl mb-3 relative z-10">Need an expert to build this?</h4>
                   <p className="text-slate-300 mb-8 max-w-md mx-auto relative z-10">
                     The strategy above is just the start. I can implement this entire system for you, fully managed.
                   </p>
                   
                   <a
                      href={CALENDLY_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white px-8 py-4 text-lg font-bold shadow-lg shadow-emerald-900/20 transition-all transform hover:-translate-y-1 w-full sm:w-auto relative z-10 ring-4 ring-white/10"
                    >
                      <Calendar className="mr-2 h-5 w-5" />
                      Book Free Implementation Call
                    </a>
                    
                    <div className="mt-4 text-xs text-slate-400">
                       Only 2 spots available this week
                    </div>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// 1. Hero Section
interface HeroProps {
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
  formRef: React.RefObject<HTMLInputElement | null>;
}

const Hero: React.FC<HeroProps> = ({ onSubmit, isLoading, formRef }) => {
  return (
    <section className="relative overflow-hidden bg-white pt-8 pb-16 lg:pt-12 lg:pb-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-center">
          
          {/* Copy Column */}
          <div className="lg:col-span-7 text-center lg:text-left mb-10 lg:mb-0">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl md:text-6xl mb-6 leading-tight">
              Double Your Ecom Leads With <span className="text-brand-600">AI Systems</span>
            </h1>
            <p className="mx-auto lg:mx-0 max-w-2xl text-lg text-slate-600 mb-8 leading-relaxed">
              Get a free, fully customized AI implementation guide tailored to your specific business needs. We analyze your inputs to show you exactly how to scale your lead generation using automated systems.
            </p>
            
            {/* Trust Indicators (Desktop) */}
            <div className="hidden lg:flex flex-col sm:flex-row items-center justify-start gap-6 text-sm text-slate-500 font-medium">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-brand-600" />
                <span>Production-Ready Architecture</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-brand-600" />
                <span>Used by Major SaaS Platforms</span>
              </div>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-5 relative z-10">
            <div className="rounded-2xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-100 ring-1 ring-slate-900/5">
              <div className="absolute -top-3 -right-3 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md transform rotate-3">
                CUSTOMIZED GUIDE
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                Get Your Custom AI Blueprint
              </h3>
              <p className="text-slate-500 text-sm mb-5">
                Enter your details below to generate a guide tailored to your business.
              </p>
              
              <form onSubmit={onSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="firstName" className="block text-xs font-bold uppercase text-slate-500 mb-1 tracking-wide">
                        First Name
                      </label>
                      <input
                        ref={formRef}
                        type="text"
                        id="firstName"
                        name="firstName"
                        required
                        className="w-full rounded-lg border-slate-300 border px-3 py-2.5 text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                        placeholder="Your name"
                      />
                    </div>
                    <div>
                        <label htmlFor="industry" className="block text-xs font-bold uppercase text-slate-500 mb-1 tracking-wide">
                            Industry
                        </label>
                        <input
                          type="text"
                          id="industry"
                          name="industry"
                          required
                          className="w-full rounded-lg border-slate-300 border px-3 py-2.5 text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                          placeholder="e.g. Fashion"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="website" className="block text-xs font-bold uppercase text-slate-500 mb-1 tracking-wide">
                      Website URL <span className="text-slate-400 font-normal lowercase ml-1">(optional)</span>
                    </label>
                    <input
                        type="text"
                        id="website"
                        name="website"
                        className="w-full rounded-lg border-slate-300 border px-3 py-2.5 text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                        placeholder="yourwebsite.com"
                    />
                  </div>
                  <div>
                    <label htmlFor="budget" className="block text-xs font-bold uppercase text-slate-500 mb-1 tracking-wide">
                      Budget
                    </label>
                    <input
                        type="text"
                        id="budget"
                        name="budget"
                        required
                        className="w-full rounded-lg border-slate-300 border px-3 py-2.5 text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                        placeholder="$2k-5k/mo"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="outcome" className="block text-xs font-bold uppercase text-slate-500 mb-1 tracking-wide">
                    Desired Outcome
                  </label>
                  <input
                    type="text"
                    id="outcome"
                    name="outcome"
                    required
                    className="w-full rounded-lg border-slate-300 border px-3 py-2.5 text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                    placeholder="e.g. Double qualified leads in 30 days"
                  />
                </div>

                <div>
                  <label htmlFor="moreInfo" className="block text-xs font-bold uppercase text-slate-500 mb-1 tracking-wide">
                    More Info About Your Business
                  </label>
                  <input
                    type="text"
                    id="moreInfo"
                    name="moreInfo"
                    required
                    className="w-full rounded-lg border-slate-300 border px-3 py-2.5 text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                    placeholder="What do you sell? Any tasks taking too much time?"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs font-bold uppercase text-slate-500 mb-1 tracking-wide">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    className="w-full rounded-lg border-slate-300 border px-4 py-3 text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all"
                    placeholder="name@company.com"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full inline-flex items-center justify-center rounded-lg bg-brand-600 px-6 py-4 text-base font-bold text-white shadow-lg hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 transition-all disabled:opacity-70 mt-2 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Generating Guide...
                    </>
                  ) : (
                    <>
                      Get My Custom Guide
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </>
                  )}
                </button>
              </form>
              
              <div className="mt-6 pt-4 border-t border-slate-100 text-center">
                 <p className="text-xs text-slate-500 mb-2">Rather have an expert build it?</p>
                 <a 
                    href={CALENDLY_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 text-sm font-bold text-emerald-700 hover:text-emerald-800 transition-colors uppercase tracking-tight bg-emerald-50 px-4 py-2 rounded-lg border border-emerald-100 w-full"
                 >
                   <Phone className="h-4 w-4" />
                   Book Free Implementation Call
                 </a>
              </div>

              <p className="mt-4 text-center text-xs text-slate-400">
                100% Secure. Unsubscribe anytime.
              </p>
            </div>
            
            {/* Trust Indicators (Mobile) */}
            <div className="lg:hidden mt-8 flex flex-col items-center gap-3 text-sm text-slate-500 font-medium">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-brand-600" />
                <span>Production-Ready Architecture</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-brand-600" />
                <span>Used by Amplitech & Selsa</span>
              </div>
            </div>
            
            {/* Decorative blob behind form */}
            <div className="absolute -top-12 -right-12 -z-10 h-[300px] w-[300px] bg-brand-100/50 rounded-full blur-3xl opacity-50"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

// 1.5 Testimonials Section (Flashy Carousel)
const Testimonials: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  
  const testimonials = [
    {
      quote: "Delivered production-ready AI infrastructure integrating multiple LLMs and vector search. Highly recommended for complex AI systems.",
      role: "CTO, SaaS Platform",
      metric: "Automated Ticketing System",
      color: "bg-gradient-to-br from-blue-500 to-indigo-600"
    },
    {
      quote: "Delivered complex multimodal agents within a multi-agent framework. Flexible, takes ownership, and consistently delivers top-tier work.",
      role: "Project Lead, AI Agency",
      metric: "Multimodal Agent Framework",
      color: "bg-gradient-to-br from-emerald-500 to-teal-600"
    },
    {
      quote: "Built our RASA model conversation search engine. Completed within time frame and helped us understand the architecture perfectly.",
      role: "Founder, Tech Startup",
      metric: "Conversational Search AI",
      color: "bg-gradient-to-br from-purple-500 to-pink-600"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % testimonials.length);
    }, 6000); // Auto-rotate every 6 seconds
    return () => clearInterval(timer);
  }, [testimonials.length]);

  return (
    <section className="py-12 bg-slate-50 overflow-hidden">
       <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Trusted by AI Leaders</h3>
          </div>
          
          <div className="max-w-5xl mx-auto relative">
            {/* Background Glow Effect */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-3xl bg-brand-100/50 blur-3xl rounded-full -z-10"></div>

            <div className="relative overflow-hidden h-[300px] md:h-[240px]">
              {testimonials.map((t, idx) => {
                // Calculate position logic for carousel
                const isActive = idx === activeIndex;
                let positionClass = 'opacity-0 translate-x-full scale-95';
                if (isActive) positionClass = 'opacity-100 translate-x-0 scale-100 z-20';
                if (idx === (activeIndex - 1 + testimonials.length) % testimonials.length) positionClass = 'opacity-0 -translate-x-full scale-95 z-10'; // exiting left

                return (
                  <div 
                    key={idx}
                    className={`absolute inset-0 transition-all duration-700 ease-out flex items-center justify-center ${positionClass}`}
                  >
                    <div className="bg-white p-8 md:p-10 rounded-2xl shadow-xl border border-slate-100 max-w-4xl w-full mx-4 relative group">
                       <div className={`absolute top-0 left-0 w-2 h-full ${t.color}`}></div>
                       <div className="md:flex items-start gap-6">
                          <div className={`hidden md:flex h-14 w-14 rounded-full ${t.color} items-center justify-center text-white shadow-lg flex-shrink-0`}>
                             <Quote className="h-6 w-6 fill-current text-white/80" />
                          </div>
                          <div className="flex-1">
                             <div className="flex gap-1 mb-4">
                               {[1,2,3,4,5].map(i => <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />)}
                             </div>
                             <p className="text-lg md:text-xl text-slate-800 font-medium leading-relaxed mb-6 font-serif italic">
                               "{t.quote}"
                             </p>
                             <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                                <div>
                                   <div className="font-bold text-slate-900">{t.role}</div>
                                   <div className="text-sm text-slate-500">Verified Client</div>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-xs font-bold text-white shadow-sm ${t.color}`}>
                                   {t.metric}
                                </div>
                             </div>
                          </div>
                       </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Indicators */}
            <div className="flex justify-center gap-3 mt-4">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${activeIndex === idx ? 'w-10 bg-brand-600' : 'w-2 bg-slate-300 hover:bg-brand-400'}`}
                  aria-label={`Go to testimonial ${idx + 1}`}
                />
              ))}
            </div>
          </div>
       </div>
    </section>
  );
}

// 2. Implementation Offer (CTA)
const Implementation: React.FC = () => {
  return (
    <section id="schedule" className="bg-slate-900 py-16 scroll-mt-16 relative overflow-hidden">
      {/* Background accent */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-4xl bg-emerald-900/20 blur-3xl -z-0"></div>
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <div className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-sm font-bold text-emerald-400 mb-6">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
          Limited Availability for New Clients
        </div>
        
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
          Want this system built for you?
        </h2>
        <p className="text-slate-300 max-w-2xl mx-auto mb-10 text-lg leading-relaxed">
          Skip the learning curve. Book a <span className="text-white font-bold">Free Implementation Strategy Call</span> and I'll show you exactly how we can deploy a custom AI Sales System for your business that qualifies leads and books meetings while you sleep.
        </p>
        
        <a 
          href={CALENDLY_LINK} 
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-8 py-5 text-lg font-bold text-white shadow-xl hover:bg-emerald-500 transition-all transform hover:-translate-y-1 hover:shadow-2xl ring-4 ring-emerald-600/20"
        >
          <Calendar className="mr-2 h-6 w-6" />
          Book Free Implementation Call
        </a>
        <p className="mt-4 text-slate-500 text-sm">
          No obligation. 100% free strategy session.
        </p>
      </div>
    </section>
  );
};

// 2.5 Other Solutions Section (Carousel)
const OtherSolutions: React.FC = () => {
  const [activeSlide, setActiveSlide] = useState(0);
  
  const solutions = [
    {
      icon: <MessageSquare className="h-8 w-8 text-white" />,
      title: "Smart Support RAG",
      subtitle: "Automated Knowledge Base",
      description: "Cut support ticket volume by 60%. Our RAG (Retrieval Augmented Generation) chatbots ingest your PDFs and Notion docs to answer complex customer queries instantly with zero hallucinations.",
      color: "bg-blue-600",
      visual: (
        <div className="w-full h-full bg-slate-100 rounded-xl flex flex-col p-4 border border-slate-200 shadow-inner relative overflow-hidden">
            <div className="flex items-center gap-2 mb-4 border-b border-slate-200 pb-2">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
            </div>
            <div className="space-y-3">
                <div className="flex justify-end">
                    <div className="bg-brand-600 text-white text-xs p-3 rounded-l-lg rounded-tr-lg max-w-[80%]">
                        Do you ship to Canada and what are the rates?
                    </div>
                </div>
                <div className="flex justify-start">
                     <div className="bg-white border border-slate-200 text-slate-600 text-xs p-3 rounded-r-lg rounded-tl-lg max-w-[90%] shadow-sm">
                        Yes, we ship to Canada via FedEx International. Rates start at $15.99 and delivery typically takes 3-5 business days.
                     </div>
                </div>
            </div>
            <div className="absolute bottom-4 left-4 right-4">
                <div className="h-2 bg-slate-200 rounded-full w-full overflow-hidden">
                    <div className="h-full bg-brand-500 w-3/4"></div>
                </div>
                <div className="flex justify-between mt-1 text-[10px] text-slate-400">
                    <span>Accuracy Score</span>
                    <span>98.5%</span>
                </div>
            </div>
        </div>
      )
    },
    {
      icon: <TrendingUp className="h-8 w-8 text-white" />,
      title: "Predictive Inventory",
      subtitle: "Demand Forecasting AI",
      description: "Never go out of stock again. Our models analyze your historical sales velocity and seasonal trends to forecast demand 4 weeks out, automating your re-order points.",
      color: "bg-indigo-600",
      visual: (
        <div className="w-full h-full bg-slate-100 rounded-xl p-6 border border-slate-200 shadow-inner flex items-end justify-center gap-3 relative">
             {/* Mock Bar Chart */}
             <div className="w-1/6 h-[40%] bg-indigo-200 rounded-t-md"></div>
             <div className="w-1/6 h-[55%] bg-indigo-300 rounded-t-md"></div>
             <div className="w-1/6 h-[45%] bg-indigo-200 rounded-t-md"></div>
             <div className="w-1/6 h-[70%] bg-indigo-400 rounded-t-md"></div>
             <div className="w-1/6 h-[85%] bg-indigo-500 rounded-t-md relative group">
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-100 whitespace-nowrap">
                    Projected: +24%
                </div>
             </div>
             
             <div className="absolute top-4 left-4 bg-white p-2 rounded-lg shadow-sm border border-slate-100">
                 <div className="text-[10px] text-slate-400 uppercase font-bold">Re-order Alert</div>
                 <div className="text-indigo-600 font-bold text-sm">SKU-1024 Low</div>
             </div>
        </div>
      )
    },
    {
      icon: <Users className="h-8 w-8 text-white" />,
      title: "Hyper-Personalization",
      subtitle: "Dynamic Email Outreach",
      description: "Stop sending generic blasts. We generate unique email sequences for every single lead based on their browsing behavior, increasing open rates by 3X.",
      color: "bg-purple-600",
      visual: (
         <div className="w-full h-full bg-slate-100 rounded-xl p-6 border border-slate-200 shadow-inner flex flex-col justify-center items-center relative">
            <div className="w-full bg-white p-4 rounded-lg shadow-sm border border-slate-100 mb-3 transform -rotate-2 scale-95 opacity-80">
                 <div className="h-2 w-1/3 bg-slate-200 rounded mb-2"></div>
                 <div className="h-2 w-full bg-slate-100 rounded mb-1"></div>
                 <div className="h-2 w-2/3 bg-slate-100 rounded"></div>
            </div>
            <div className="w-full bg-white p-4 rounded-lg shadow-md border border-slate-100 z-10">
                 <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-xs">A</div>
                    <div>
                        <div className="text-xs font-bold text-slate-800">Personalized for Alex</div>
                        <div className="text-[10px] text-slate-400">Subject: Regarding your cart...</div>
                    </div>
                 </div>
                 <div className="space-y-2">
                    <div className="h-2 w-full bg-slate-100 rounded"></div>
                    <div className="h-2 w-5/6 bg-slate-100 rounded"></div>
                    <div className="h-2 w-4/6 bg-slate-100 rounded"></div>
                 </div>
            </div>
         </div>
      )
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % solutions.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [solutions.length]);

  const nextSlide = () => setActiveSlide((prev) => (prev + 1) % solutions.length);
  const prevSlide = () => setActiveSlide((prev) => (prev - 1 + solutions.length) % solutions.length);

  return (
    <section className="py-20 bg-slate-50 overflow-hidden">
       <div className="container mx-auto px-4 sm:px-6 lg:px-8">
         <div className="text-center max-w-3xl mx-auto mb-12">
           <h2 className="text-3xl font-bold text-slate-900 mb-4">
             More Than Just Lead Gen
           </h2>
           <p className="text-lg text-brand-700 font-medium bg-brand-50 inline-block px-4 py-1 rounded-full border border-brand-100">
             Get your customized guide on how to double your leads using these systems.
           </p>
         </div>
         
         {/* Carousel Container */}
         <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden relative min-h-[500px] lg:h-[500px]">
            <div className="h-full flex transition-transform duration-500 ease-in-out" style={{ transform: `translateX(-${activeSlide * 100}%)` }}>
                {solutions.map((sol, idx) => (
                    <div key={idx} className="w-full flex-shrink-0 h-full lg:flex">
                        {/* Left Content */}
                        <div className="lg:w-1/2 p-8 lg:p-16 flex flex-col justify-center bg-white z-10 relative">
                            <div className={`w-16 h-16 ${sol.color} rounded-2xl flex items-center justify-center shadow-lg mb-8 transform -rotate-3`}>
                                {sol.icon}
                            </div>
                            <div className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">{sol.subtitle}</div>
                            <h3 className="text-4xl font-bold text-slate-900 mb-6">{sol.title}</h3>
                            <p className="text-lg text-slate-600 leading-relaxed mb-8">
                                {sol.description}
                            </p>
                            
                            {/* Slide Indicators Mobile */}
                            <div className="flex lg:hidden gap-2 mt-4">
                                {solutions.map((_, dotIdx) => (
                                    <button 
                                        key={dotIdx}
                                        onClick={() => setActiveSlide(dotIdx)}
                                        className={`w-2 h-2 rounded-full transition-all ${activeSlide === dotIdx ? `w-8 ${sol.color}` : 'bg-slate-300'}`}
                                    />
                                ))}
                            </div>
                        </div>
                        
                        {/* Right Visual */}
                        <div className={`lg:w-1/2 p-8 lg:p-16 ${sol.color} bg-opacity-5 flex items-center justify-center relative overflow-hidden`}>
                             {/* Decorative circle */}
                             <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 ${sol.color} opacity-10 rounded-full blur-3xl`}></div>
                             
                             <div className="relative z-10 w-full max-w-md aspect-square transform transition-all duration-700 hover:scale-105">
                                 {sol.visual}
                             </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Controls */}
            <button 
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/80 backdrop-blur shadow-lg border border-slate-100 flex items-center justify-center hover:bg-white transition-all z-20 hidden lg:flex text-slate-600 hover:text-slate-900"
            >
                <ChevronLeft className="h-6 w-6" />
            </button>
            <button 
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/80 backdrop-blur shadow-lg border border-slate-100 flex items-center justify-center hover:bg-white transition-all z-20 hidden lg:flex text-slate-600 hover:text-slate-900"
            >
                <ChevronRight className="h-6 w-6" />
            </button>
            
            {/* Dots Desktop */}
            <div className="absolute bottom-8 left-16 gap-3 hidden lg:flex z-20">
                {solutions.map((_, dotIdx) => (
                    <button 
                        key={dotIdx}
                        onClick={() => setActiveSlide(dotIdx)}
                        className={`h-2 rounded-full transition-all duration-300 ${activeSlide === dotIdx ? 'w-12 bg-slate-900' : 'w-2 bg-slate-300 hover:bg-slate-400'}`}
                    />
                ))}
            </div>
         </div>
       </div>
    </section>
  );
}

// 2.7 Image Generator Section
const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState<'1K' | '2K' | '4K'>('1K');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    checkKey();
  }, []);

  const checkKey = async () => {
    if ((window as any).aistudio) {
       const has = await (window as any).aistudio.hasSelectedApiKey();
       setHasKey(has);
    }
  };

  const handleConnect = async () => {
    if ((window as any).aistudio) {
        await (window as any).aistudio.openSelectKey();
        await checkKey();
    }
  };

  const generate = async () => {
    if (!prompt) return;
    setLoading(true);
    setImage(null);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-image-preview',
            contents: {
                parts: [{ text: prompt }]
            },
            config: {
                imageConfig: {
                    imageSize: size,
                    aspectRatio: "1:1"
                }
            }
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                setImage(`data:image/png;base64,${part.inlineData.data}`);
                break;
            }
        }
    } catch (e) {
        console.error(e);
        if (e instanceof Error && e.message.includes("Requested entity was not found")) {
             setHasKey(false);
        }
        alert("Generation failed. Please try again.");
    }
    setLoading(false);
  };

  return (
    <section className="py-20 bg-white border-t border-slate-100">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-16 items-center">
           {/* Description */}
           <div className="lg:col-span-5">
              <div className="inline-flex items-center rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 mb-6">
                 <Sparkles className="h-3 w-3 mr-2" />
                 LIVE DEMO
              </div>
              <h2 className="text-3xl font-bold text-slate-900 mb-4">
                AI Product Photography Studio
              </h2>
              <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                See the power of our <strong>Visual Intelligence Engine</strong>. Generate high-converting product assets in seconds without a photoshoot.
              </p>
              
              <div className="space-y-4 mb-8">
                 <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 flex-shrink-0 mt-1">
                        <Zap className="h-4 w-4" />
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-900">Instant Generation</h4>
                        <p className="text-sm text-slate-500">Create 4K assets in under 10 seconds.</p>
                    </div>
                 </div>
                 <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 flex-shrink-0 mt-1">
                        <ImageIcon className="h-4 w-4" />
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-900">Commercial Rights</h4>
                        <p className="text-sm text-slate-500">Full usage rights for all generated media.</p>
                    </div>
                 </div>
              </div>
           </div>
           
           {/* Tool */}
           <div className="lg:col-span-7">
              <div className="bg-slate-900 rounded-2xl p-2 shadow-2xl ring-4 ring-slate-900/5 relative overflow-hidden">
                 {/* Top Bar */}
                 <div className="bg-slate-800 rounded-t-xl p-3 flex items-center gap-2 mb-1">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <div className="ml-auto text-xs font-mono text-slate-400">gemini-3-pro-image-preview</div>
                 </div>
                 
                 <div className="bg-slate-950 rounded-b-xl p-6 md:p-8 min-h-[400px] flex flex-col items-center justify-center relative">
                    {/* Grid Background */}
                    <div className="absolute inset-0 opacity-10" 
                         style={{ backgroundImage: 'radial-gradient(#6366f1 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
                    </div>

                    {!hasKey ? (
                       <div className="text-center z-10">
                          <div className="w-16 h-16 bg-slate-800 rounded-2xl mx-auto mb-6 flex items-center justify-center border border-slate-700">
                             <Lock className="h-8 w-8 text-slate-400" />
                          </div>
                          <h3 className="text-xl font-bold text-white mb-2">Unlock Demo Mode</h3>
                          <p className="text-slate-400 mb-6 max-w-xs mx-auto">Connect your Google AI key to experience the generator live.</p>
                          <button 
                             onClick={handleConnect}
                             className="bg-white text-slate-900 hover:bg-slate-100 font-bold py-3 px-6 rounded-lg transition-all flex items-center gap-2 mx-auto"
                          >
                             Connect Google AI
                             <ArrowRight className="h-4 w-4" />
                          </button>
                       </div>
                    ) : (
                       <div className="w-full max-w-lg z-10">
                          {image ? (
                             <div className="space-y-4 animate-in zoom-in duration-300">
                                <div className="rounded-xl overflow-hidden border border-slate-700 shadow-2xl">
                                   <img src={image} alt="Generated" className="w-full h-auto" />
                                </div>
                                <div className="flex gap-2">
                                   <button 
                                     onClick={() => setImage(null)}
                                     className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-lg font-medium transition-colors"
                                   >
                                     Generate Another
                                   </button>
                                   <a 
                                     href={image} 
                                     download="generated-product.png"
                                     className="bg-brand-600 hover:bg-brand-700 text-white px-4 rounded-lg flex items-center justify-center"
                                   >
                                     <Download className="h-5 w-5" />
                                   </a>
                                </div>
                             </div>
                          ) : (
                             <div className="space-y-4">
                                <div className="flex gap-2">
                                   <input 
                                     type="text" 
                                     value={prompt}
                                     onChange={(e) => setPrompt(e.target.value)}
                                     placeholder="Describe a product (e.g., 'Futuristic running shoe on neon street')" 
                                     className="flex-1 bg-slate-800 border-slate-700 border rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all"
                                   />
                                   <select 
                                     value={size}
                                     onChange={(e) => setSize(e.target.value as any)}
                                     className="bg-slate-800 border-slate-700 border rounded-lg px-3 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:outline-none w-24 text-sm font-bold"
                                   >
                                     <option value="1K">1K</option>
                                     <option value="2K">2K</option>
                                     <option value="4K">4K</option>
                                   </select>
                                </div>
                                <button 
                                   onClick={generate}
                                   disabled={loading || !prompt}
                                   className="w-full bg-brand-600 hover:bg-brand-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-4 rounded-lg transition-all shadow-lg shadow-brand-900/20 flex items-center justify-center gap-2"
                                >
                                   {loading ? (
                                      <>
                                         <Loader2 className="h-5 w-5 animate-spin" />
                                         Creating Asset...
                                      </>
                                   ) : (
                                      <>
                                         <Sparkles className="h-5 w-5" />
                                         Generate Image
                                      </>
                                   )}
                                </button>
                                <div className="text-center">
                                   <p className="text-xs text-slate-500">Powered by Nano Banana Pro</p>
                                </div>
                             </div>
                          )}
                       </div>
                    )}
                 </div>
              </div>
           </div>
        </div>
      </div>
    </section>
  );
}

// 3. Value Summary Section
const ValueSummary: React.FC = () => {
  const values = [
    {
      icon: <Bot className="h-8 w-8 text-brand-600" />,
      title: "Automate Lead Qualification",
      description: "Learn how we used LLMs to build systems that ask smart questions, qualify intent, and filter out tire-kickers before they ever reach your sales team."
    },
    {
      icon: <Mic className="h-8 w-8 text-brand-600" />,
      title: "Human-Grade Voice Synthesis",
      description: "See the tech stack (ElevenLabs + Whisper) behind voice bots that sound so real, customers don't realize they're talking to AI."
    },
    {
      icon: <BarChart className="h-8 w-8 text-brand-600" />,
      title: "Direct CRM Integration",
      description: "Don't just chat. Learn to automatically route qualified leads into Salesforce or HubSpot with structured data summaries."
    }
  ];

  return (
    <section className="bg-white py-20 border-t border-slate-100">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-bold text-slate-900">
            Why Generic Chatbots Fail & Systems Succeed
          </h2>
          <p className="mt-4 text-lg text-slate-600">
            Most "AI" is just a fancy FAQ search. The architecture broken down in this guide is a full-stack sales employee that never sleeps.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {values.map((item, idx) => (
            <div key={idx} className="bg-slate-50 rounded-xl p-8 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="bg-white w-14 h-14 rounded-lg flex items-center justify-center mb-6 shadow-sm ring-1 ring-slate-100">
                {item.icon}
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
              <p className="text-slate-600 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// 4. Authority Section
const Authority: React.FC = () => {
  return (
    <section className="py-20 border-t border-slate-200 bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
             <div className="text-sm font-bold text-brand-600 uppercase tracking-wide mb-2">About The Architect</div>
             <h2 className="text-3xl font-bold text-slate-900 mb-6">Built by a Lead AI Engineer, Not a "Prompt Engineer"</h2>
             <p className="text-slate-600 text-lg mb-6 leading-relaxed">
               I specialize in building enterprise-grade conversational AI.
             </p>
             <p className="text-slate-600 mb-6 leading-relaxed">
               From architecting <strong>Selsa.ai</strong> (a SaaS for AI sales agents) to building the <strong>Amplitech</strong> sidekick platform, I don't just write prompts—I build full-stack systems that integrate Voice, RAG, and complex backend logic.
             </p>
             <p className="text-slate-600 mb-8 leading-relaxed">
               This guide deconstructs the exact architecture used in these production systems so you can implement them for your store or agency.
             </p>
             
             <div className="flex flex-wrap gap-3 justify-center">
               <span className="bg-slate-50 border border-slate-200 text-slate-700 px-4 py-2 rounded-full text-sm font-medium">FastAPI</span>
               <span className="bg-slate-50 border border-slate-200 text-slate-700 px-4 py-2 rounded-full text-sm font-medium">ElevenLabs</span>
               <span className="bg-slate-50 border border-slate-200 text-slate-700 px-4 py-2 rounded-full text-sm font-medium">GPT-4o</span>
               <span className="bg-slate-50 border border-slate-200 text-slate-700 px-4 py-2 rounded-full text-sm font-medium">RAG</span>
               <span className="bg-slate-50 border border-slate-200 text-slate-700 px-4 py-2 rounded-full text-sm font-medium">Vector DBs</span>
             </div>
        </div>
      </div>
    </section>
  );
};

// 5. Extras (FAQ & Footer)
const Extras: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    {
      q: "Does this work for any niche?",
      a: "Yes. The underlying architecture (RAG + LLM) can be trained on any product catalog or service offering, from high-ticket dropshipping to SEO agency services."
    },
    {
      q: "Do I need to know how to code?",
      a: "To build it yourself using this guide? Yes, some Python knowledge helps. However, the guide explains the logic clearly for non-tech founders to understand what is possible."
    },
    {
      q: "Is the guide really free?",
      a: "100% free. I build high-end systems for clients; this guide is how I demonstrate my expertise."
    }
  ];

  return (
    <section className="py-20 bg-slate-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
        <h2 className="text-2xl font-bold text-slate-900 mb-10 text-center">Frequently Asked Questions</h2>
        
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="border border-slate-200 rounded-lg overflow-hidden bg-white">
              <button 
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                className="w-full flex items-center justify-between p-4 bg-white hover:bg-slate-50 transition-colors text-left"
              >
                <span className="font-semibold text-slate-800">{faq.q}</span>
                {openIndex === idx ? <ChevronUp className="h-5 w-5 text-slate-500"/> : <ChevronDown className="h-5 w-5 text-slate-500"/>}
              </button>
              {openIndex === idx && (
                <div className="p-4 bg-white text-slate-600 border-t border-slate-200">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-20 pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center text-sm text-slate-500">
          <div>&copy; {new Date().getFullYear()} EcomAI Systems. All rights reserved.</div>
          <div className="flex gap-6 mt-4 md:mt-0">
             <span className="cursor-pointer hover:text-slate-900">Privacy Policy</span>
             <span className="cursor-pointer hover:text-slate-900">Terms of Service</span>
          </div>
        </div>
      </div>
    </section>
  );
};

// --- Main App Component ---

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showExitPopup, setShowExitPopup] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [hasSeenPopup, setHasSeenPopup] = useState(false);
  const [submittedData, setSubmittedData] = useState<Record<string, any> | null>(null);
  const [webhookContent, setWebhookContent] = useState<string | null>(null);
  const [useFallback, setUseFallback] = useState(false);
  
  const formInputRef = React.useRef<HTMLInputElement | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Immediate UI feedback
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    setSubmittedData(data);
    
    // Reset states
    setWebhookContent(null);
    setUseFallback(false);
    setShowSuccessPopup(true); // Show popup immediately (it will show loading)

    // Fire Webhook
    try {
      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`Webhook failed with status: ${response.status}`);
      }

      const result = await response.json();
      // Try to extract content from likely keys in n8n JSON response
      const content = result.output || result.html || result.text || result.content || result.message || (typeof result === 'string' ? result : JSON.stringify(result));
      
      if (content) {
        setWebhookContent(content);
      } else {
        throw new Error("No content returned from webhook");
      }

    } catch (error) {
      console.warn("Webhook error, switching to fallback generation:", error);
      setUseFallback(true);
    }
  };

  // Exit Intent Logic
  useEffect(() => {
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !hasSeenPopup && !showSuccessPopup) {
        setShowExitPopup(true);
        setHasSeenPopup(true);
      }
    };

    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, [hasSeenPopup, showSuccessPopup]);

  // Scroll to form handler for Popup CTA
  const handlePopupCta = () => {
    setShowExitPopup(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      formInputRef.current?.focus();
    }, 500);
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      <ExitIntentPopup 
        isOpen={showExitPopup} 
        onClose={() => setShowExitPopup(false)} 
        onCtaClick={handlePopupCta}
      />

      <SuccessPopup 
        isOpen={showSuccessPopup} 
        onClose={() => setShowSuccessPopup(false)}
        data={submittedData}
        webhookContent={webhookContent}
        useFallback={useFallback}
      />

      {/* Navigation */}
      <nav className="border-b border-slate-100 bg-white/95 backdrop-blur-md sticky top-0 z-40 transition-all shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo */}
          <div className="font-bold text-xl tracking-tight text-slate-900 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => window.scrollTo(0,0)}>
             <span className="text-slate-900">Ecom</span><span className="text-brand-600">AI</span>
          </div>
          <div className="flex items-center gap-4">
             {/* Sticky CTA Button */}
             <a 
               href={CALENDLY_LINK}
               target="_blank"
               rel="noopener noreferrer"
               className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/30 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
             >
               Book Free Implementation Call
             </a>
          </div>
        </div>
      </nav>

      <main>
        <Hero onSubmit={handleSubmit} isLoading={isLoading} formRef={formInputRef} />
        <Testimonials />
        <Implementation />
        <OtherSolutions />
        <ImageGenerator />
        <ValueSummary />
        <Authority />
        <Extras />
      </main>
    </div>
  );
};

export default App;