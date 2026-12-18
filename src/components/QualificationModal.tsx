import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { X, ArrowLeft, ArrowRight, MessageCircle } from 'lucide-react';

interface QualificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (answers: Record<string, string | string[]>) => void;
  ctaLabel: string;
  presetService?: string;
}

export const SERVICE_LABELS = {
  filter: 'Página de qualificação para WhatsApp',
  landing: 'Landing page sob medida',
  both: 'As duas coisas',
  unsure: 'Ainda não sei, quero conversar',
} as const;

const steps = [
  {
    key: 'service',
    question: 'O que você quer criar?',
    multiple: false,
    options: [SERVICE_LABELS.filter, SERVICE_LABELS.landing, SERVICE_LABELS.both, SERVICE_LABELS.unsure],
  },
  {
    key: 'offerType',
    question: 'Que tipo de oferta você quer divulgar?',
    multiple: true,
    options: [
      'Serviço local',
      'Clínica / estética / saúde',
      'Imóvel / imobiliária',
      'Curso / evento',
      'Promoção específica',
      'Outro tipo de negócio',
    ],
  },
  {
    key: 'currentAds',
    question: 'Você já anuncia hoje?',
    multiple: true,
    options: [
      'Instagram/Facebook',
      'Google',
      'Outras plataformas',
      'Ainda não anuncio',
      'Estou planejando começar',
    ],
  },
  {
    key: 'mainProblem',
    question: 'Qual é o maior problema nos contatos hoje?',
    multiple: true,
    options: [
      'Muita gente curiosa',
      'Pessoas chamam sem contexto',
      'Muitos perguntam preço e somem',
      'Poucos contatos chegam no WhatsApp',
      'Quero organizar melhor o atendimento',
      'Preciso de uma página para a minha oferta',
    ],
  },
  {
    key: 'timeframe',
    question: 'Quando você quer colocar isso no ar?',
    multiple: false,
    options: [
      'O quanto antes',
      'Ainda esta semana',
      'Nos próximos 15 dias',
      'Neste mês',
      'Estou só pesquisando',
    ],
  },
  {
    key: 'identification',
    question: 'Quase lá! Como posso identificar seu pedido?',
    inputs: [
      { key: 'name', label: 'Nome', placeholder: 'Seu nome', required: true },
      { key: 'businessName', label: 'Nome do negócio', placeholder: 'Empresa (opcional)', required: false },
      { key: 'phone', label: 'Seu WhatsApp', placeholder: '(11) 99999-9999', required: false, description: 'Ajuda a identificar melhor seu atendimento quando você chamar.' },
    ],
  },
];

const maskPhone = (value: string): string => {
  const digits = value.replace(/^\s*\+55/, '').replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

const normalizePhone = (masked: string): string => {
  const digits = masked.replace(/\D/g, '');
  if (digits.length >= 10) return `55${digits}`;
  return digits;
};

export const trackEvent = (eventName: string, params: Record<string, any> = {}) => {
  const eventID = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15);
  
  const getCookie = (name: string) => {
    if (typeof document === 'undefined') return undefined;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift();
    return undefined;
  };

  const setCookie = (name: string, value: string, days: number) => {
    if (typeof document === 'undefined') return;
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    document.cookie = `${name}=${value};expires=${date.toUTCString()};path=/`;
  };

  const fbp = getCookie('_fbp');
  let fbc = getCookie('_fbc');

  if (!fbc && typeof window !== 'undefined') {
    const urlParams = new URLSearchParams(window.location.search);
    const fbclid = urlParams.get('fbclid');
    if (fbclid) {
      fbc = `fb.1.${Date.now()}.${fbclid}`;
      setCookie('_fbc', fbc, 90);
    }
  }

  let utms: Record<string, string> = {};
  if (typeof window !== 'undefined') {
    const urlParams = new URLSearchParams(window.location.search);
    const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
    utmKeys.forEach(key => {
      const val = urlParams.get(key);
      if (val) utms[key] = val;
    });
  }

  let externalId = '';
  if (typeof window !== 'undefined') {
    externalId = localStorage.getItem('anon_external_id') || '';
    if (!externalId) {
      externalId = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15);
      localStorage.setItem('anon_external_id', externalId);
    }
  }

  const { name: piiName, phone: piiPhone, email: piiEmail, businessName: organization, ...safeParams } = params;

  if (typeof window !== 'undefined' && 'fbq' in window) {
    // Determine whether to use track or trackCustom based on standard events
    const standardEvents = ['Contact', 'Lead'];
    const trackMethod = standardEvents.includes(eventName) ? 'track' : 'trackCustom';
    
    (window as any).fbq(trackMethod, eventName, safeParams, { eventID });
  }

  fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventName,
      eventID,
      customData: params,
      sourceUrl: typeof window !== 'undefined' ? window.location.href : '',
      fbp,
      fbc,
      externalId,
      utms,
      clientUserAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    }),
  }).catch((err) => console.error('Error sending CAPI event:', err));
};

export function QualificationModal({ isOpen, onClose, onComplete, ctaLabel, presetService }: QualificationModalProps) {
  const startedRef = React.useRef(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [isFinished, setIsFinished] = useState(false);

  // For the final step (text inputs)
  const [nameInput, setNameInput] = useState('');
  const [businessInput, setBusinessInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const backdropPressed = React.useRef(false);
  const reduceMotion = useReducedMotion();
  const focusQuestion = React.useCallback((heading: HTMLHeadingElement | null) => {
    heading?.focus({ preventScroll: true });
  }, [isOpen]);

  React.useLayoutEffect(() => {
    backdropPressed.current = false;
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true });

    return () => {
      dialog.close();
      opener?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  // Track opening
  React.useEffect(() => {
    if (isOpen) {
      startedRef.current = false;
      setCurrentStep(presetService ? 1 : 0);
      setAnswers(presetService ? { service: presetService } : {});
      setIsFinished(false);
      setNameInput('');
      setBusinessInput('');
      setPhoneInput('');
      setEmailInput('');
      document.body.style.overflow = 'hidden';

      trackEvent('FilterOpen', {
        cta_label: ctaLabel,
        page_path: window.location.pathname,
      });
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen, ctaLabel, presetService]);

  const handleOptionSelect = (key: string, value: string, multiple?: boolean) => {
    if (multiple) {
      let currentValues = (answers[key] as string[]) || [];

      if (key === 'currentAds') {
        const exclusiveOptions = ['Ainda não anuncio', 'Estou planejando começar'];
        
        if (exclusiveOptions.includes(value)) {
          if (currentValues.includes(value)) {
             currentValues = currentValues.filter(v => v !== value);
          } else {
             currentValues = [value];
          }
        } else {
          currentValues = currentValues.filter(v => !exclusiveOptions.includes(v));
          
          if (currentValues.includes(value)) {
            currentValues = currentValues.filter((v) => v !== value);
          } else {
            currentValues = [...currentValues, value];
          }
        }
        
        setAnswers({ ...answers, [key]: currentValues });
        return;
      }
      
      const newValues = currentValues.includes(value)
        ? currentValues.filter((v) => v !== value)
        : [...currentValues, value];
      
      setAnswers({ ...answers, [key]: newValues });
      return; // Do not auto-advance
    }

    const newAnswers = { ...answers, [key]: value };
    setAnswers(newAnswers);

    if (!startedRef.current) {
      startedRef.current = true;
      trackEvent('QualificationStart', { cta_label: ctaLabel, first_answer: value });
    } else {
      trackEvent('QualificationStep', { step_number: currentStep + 1, step_name: key, answer: value, cta_label: ctaLabel });
    }

    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      finishFilter(newAnswers);
    }
  };

  const handleNextStepMultiple = () => {
    const key = steps[currentStep].key;
    const currentValues = (answers[key] as string[]) || [];
    
    if (currentValues.length === 0) return;

    if (!startedRef.current) {
      startedRef.current = true;
      trackEvent('QualificationStart', { cta_label: ctaLabel, first_answer: currentValues.join(', ') });
    } else {
      trackEvent('QualificationStep', { step_number: currentStep + 1, step_name: key, answer: currentValues.join(', '), cta_label: ctaLabel });
    }

    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      finishFilter(answers);
    }
  };

  const handleNextInput = () => {
    if (!nameInput.trim()) return;

    const newAnswers = {
      ...answers,
      name: nameInput,
      businessName: businessInput,
      phone: phoneInput,
      email: emailInput,
    };
    setAnswers(newAnswers);
    
    trackEvent('QualificationStep', { step_number: currentStep + 1, step_name: 'identification', cta_label: ctaLabel });

    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      finishFilter(newAnswers);
    }
  };

  const finishFilter = (finalAnswers: Record<string, string | string[]>) => {
    setIsFinished(true);
    
    // Format arrays as comma-separated strings for events
    const formatForEvent = (val: string | string[] | undefined) => {
      if (Array.isArray(val)) return val.join(', ');
      return val;
    };

    const phoneNormalized = normalizePhone(String(finalAnswers.phone || ''));
    trackEvent('QualificationComplete', {
      cta_label: ctaLabel,
      offer_type: formatForEvent(finalAnswers.offerType),
      current_ads: formatForEvent(finalAnswers.currentAds),
      main_problem: formatForEvent(finalAnswers.mainProblem),
      service: formatForEvent(finalAnswers.service),
      timeframe: formatForEvent(finalAnswers.timeframe),
      name: finalAnswers.name,
      businessName: finalAnswers.businessName,
      phone: phoneNormalized,
      email: finalAnswers.email,
    });
    trackEvent('Lead', {
      content_name: 'LP de qualificação WhatsApp Ads',
      lead_type: 'qualified_whatsapp_lead',
      service: formatForEvent(finalAnswers.service),
      cta_label: ctaLabel,
      name: finalAnswers.name,
      businessName: finalAnswers.businessName,
      phone: phoneNormalized,
      email: finalAnswers.email,
    });
  };

  const handleWhatsAppRedirect = () => {
    // Format arrays as comma-separated strings for events
    const formatForEvent = (val: string | string[] | undefined) => {
      if (Array.isArray(val)) return val.join(', ');
      return val;
    };

    trackEvent('Contact', {
      destination: 'whatsapp',
      cta_label: 'filtro_finalizado',
      lead_type: 'qualified_whatsapp_lead',
      content_name: 'LP de qualificação WhatsApp Ads',
      offer_type: formatForEvent(answers.offerType),
      current_ads: formatForEvent(answers.currentAds),
      main_problem: formatForEvent(answers.mainProblem),
      service: formatForEvent(answers.service),
      timeframe: formatForEvent(answers.timeframe),
      name: answers.name,
      businessName: answers.businessName,
      phone: normalizePhone(String(answers.phone || '')),
      email: answers.email,
    });
    
    // Clear external ID so future tests/leads are treated as new entities
    if (typeof window !== 'undefined') {
      localStorage.removeItem('anon_external_id');
    }
    
    // Trigger GA4 event
    if (typeof window !== 'undefined' && 'gtag' in window) {
      (window as any).gtag('event', 'generate_lead', {
        method: 'WhatsApp',
        event_category: 'Contact',
        event_label: 'WhatsApp Filter Complete'
      });
    }

    // Call parent handler to do the actual redirect logic which will format the URL
    onComplete(answers);
  };

  if (!isOpen) return null;

  return (
    <motion.dialog
      ref={dialogRef}
      aria-labelledby="qualification-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => {
        backdropPressed.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (backdropPressed.current && event.target === event.currentTarget) onClose();
        backdropPressed.current = false;
      }}
      className="no-claro fixed inset-0 m-auto bg-paper w-full max-w-none sm:max-w-lg h-full max-h-none sm:h-auto sm:max-h-[90dvh] sm:rounded-2xl shadow-2xl open:flex flex-col overflow-hidden border-t sm:border border-sand-400 backdrop:bg-ink/70 backdrop:backdrop-blur-sm"
    >
          {/* Header */}
          <div className="flex items-center justify-between p-4 sm:p-5 border-b border-ink/10 bg-white z-10 shrink-0">
            <div>
              <p className="rotulo text-[11px] text-mute-light mb-1">Passo a passo</p>
              <h2 id="qualification-modal-title" className="text-lg font-bold text-earth-900 leading-tight">
                {isFinished ? 'Tudo certo!' : 'Vamos entender sua necessidade?'}
              </h2>
            </div>
            <button
              type="button"
              aria-label="Fechar filtro"
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-paper text-earth-800 hover:bg-sand-400/50 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {!isFinished && (
            <div className="bg-ink/10 h-1.5 w-full shrink-0">
              <div 
                className="bg-sun h-full transition-all duration-300 ease-out"
                style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              ></div>
            </div>
          )}

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 sm:pb-8 flex flex-col">
            {!isFinished ? (
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={reduceMotion ? false : { opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: reduceMotion ? 0 : 0.2 }}
                  className="flex-1 flex flex-col"
                >
                  <p className="rotulo text-[12px] text-mute-light mb-5 self-start">
                    Pergunta {currentStep + 1} de {steps.length}
                  </p>
                  
                  <h3 ref={focusQuestion} tabIndex={-1} className="text-[26px] font-semibold text-ink mb-2 leading-tight">
                    {steps[currentStep].question}
                  </h3>
                  
                  {steps[currentStep].multiple && (
                    <p className="text-[14px] text-earth-800 mb-6">
                      {steps[currentStep].key === 'currentAds'
                        ? 'Você pode marcar mais de uma plataforma.'
                        : 'Você pode marcar mais de uma opção.'}
                    </p>
                  )}
                  {!steps[currentStep].multiple && (
                    <div className="mb-6"></div>
                  )}

                  {steps[currentStep].options ? (
                    <div className="flex flex-col gap-3 mt-auto sm:mt-0">
                      {steps[currentStep].options.map((option, idx) => {
                        const isSelected = steps[currentStep].multiple 
                          ? ((answers[steps[currentStep].key] as string[]) || []).includes(option)
                          : answers[steps[currentStep].key] === option;
                        
                        return (
                          <button
                            key={idx}
                            aria-pressed={steps[currentStep].multiple ? isSelected : undefined}
                            onClick={() => handleOptionSelect(steps[currentStep].key, option, steps[currentStep].multiple)}
                            className={`w-full text-left px-5 py-4 rounded-[14px] border transition-colors text-[16px] flex items-center justify-between group ${
                              isSelected 
                                ? 'bg-sun border-ink border-2 text-ink font-semibold'
                                : 'bg-white border-ink/20 border-2 hover:border-ink text-ink font-semibold'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              {steps[currentStep].multiple && (
                                <div className={`w-5 h-5 rounded flex items-center justify-center shrink-0 border ${isSelected ? 'bg-ink border-ink' : 'bg-white border-ink/40 group-hover:border-ink'}`}>
                                  {isSelected && <svg viewBox="0 0 14 14" fill="none" className="w-3.5 h-3.5 text-white stroke-2"><path d="M3 7.5L6 10.5L11 3.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                                </div>
                              )}
                              {option}
                            </div>
                            {!steps[currentStep].multiple && (
                              <ArrowRight className="w-5 h-5 text-ink/40 group-hover:text-ink transition-colors" />
                            )}
                          </button>
                        );
                      })}
                      
                      {steps[currentStep].multiple && (
                        <button
                          onClick={handleNextStepMultiple}
                          disabled={((answers[steps[currentStep].key] as string[]) || []).length === 0}
                          className="mt-2 w-full bg-ink text-white font-semibold py-4 rounded-[10px] hover:bg-ink-2 disabled:opacity-50 disabled:hover:bg-terracotta transition-colors flex items-center justify-center"
                        >
                          Continuar
                        </button>
                      )}
                    </div>
                  ) : (
                    <form
                      className="flex flex-col gap-5 mt-auto sm:mt-0"
                      onSubmit={(event) => {
                        event.preventDefault();
                        handleNextInput();
                      }}
                    >
                      <div>
                        <label htmlFor="nameInput" className="block text-sm font-bold text-earth-900 mb-1.5">Seu nome</label>
                        <input 
                          id="nameInput"
                          required
                          name="name"
                          autoComplete="name"
                          spellCheck="false"
                          type="text" 
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          placeholder="Ex: João Silva"
                          className="w-full px-4 py-3.5 rounded-[12px] bg-white border-2 border-ink/20 focus:outline-none focus:border-ink focus:ring-2 focus:ring-sun font-medium text-earth-900 placeholder:text-earth-800/40"
                        />
                      </div>
                      <div>
                        <label htmlFor="businessInput" className="block text-sm font-bold text-earth-900 mb-1.5">Nome do negócio <span className="text-earth-800 font-normal">(Opcional)</span></label>
                        <input 
                          id="businessInput"
                          name="organization"
                          autoComplete="organization"
                          spellCheck="false"
                          type="text" 
                          value={businessInput}
                          onChange={(e) => setBusinessInput(e.target.value)}
                          placeholder="Ex: Clínica Sorriso"
                          className="w-full px-4 py-3.5 rounded-[12px] bg-white border-2 border-ink/20 focus:outline-none focus:border-ink focus:ring-2 focus:ring-sun font-medium text-earth-900 placeholder:text-earth-800/40"
                        />
                      </div>
                      <div>
                        <label htmlFor="emailInput" className="block text-sm font-bold text-earth-900 mb-1.5">E-mail <span className="text-earth-800 font-normal">(Opcional)</span></label>
                        <input 
                          id="emailInput"
                          name="email"
                          autoComplete="email"
                          spellCheck="false"
                          type="email" 
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          placeholder="Ex: joao@email.com"
                          className="w-full px-4 py-3.5 rounded-[12px] bg-white border-2 border-ink/20 focus:outline-none focus:border-ink focus:ring-2 focus:ring-sun font-medium text-earth-900 placeholder:text-earth-800/40"
                        />
                      </div>
                      <div>
                        <label htmlFor="phoneInput" className="block text-sm font-bold text-earth-900 mb-1.5">Seu WhatsApp <span className="text-earth-800 font-normal">(Opcional)</span></label>
                        <input 
                          id="phoneInput"
                          name="phone"
                          autoComplete="tel-national"
                          spellCheck="false"
                          type="tel" 
                          value={phoneInput}
                          onChange={(e) => setPhoneInput(maskPhone(e.target.value))}
                          placeholder="(11) 99999-9999"
                          className="w-full px-4 py-3.5 rounded-[12px] bg-white border-2 border-ink/20 focus:outline-none focus:border-ink focus:ring-2 focus:ring-sun font-medium text-earth-900 placeholder:text-earth-800/40 mb-1"
                        />
                        <p className="text-xs text-earth-800">Ajuda a identificar melhor seu atendimento quando você chamar.</p>
                      </div>
                      
                      <button
                        type="submit"
                        className="mt-4 w-full bg-ink text-white font-semibold py-4 rounded-[10px] hover:bg-ink-2 disabled:opacity-50 disabled:hover:bg-terracotta transition-colors flex items-center justify-center"
                      >
                        Enviar para o WhatsApp
                      </button>
                      <p className="text-[11px] text-center text-earth-800/80 mt-1 pb-1">
                        Suas informações são usadas apenas para preparar o atendimento.{' '}
                        <a href="/privacidade" target="_blank" rel="noopener noreferrer" className="underline hover:text-terracotta transition-colors">
                          Política de privacidade
                        </a>
                      </p>
                    </form>
                  )}
                  
                  {currentStep > 0 && (
                    <button 
                      onClick={() => setCurrentStep(prev => prev - 1)}
                      className="mt-6 font-medium text-earth-800 hover:text-terracotta flex items-center justify-center gap-2 self-center sm:self-start py-2"
                    >
                      <ArrowLeft className="w-4 h-4" /> Voltar etapa
                    </button>
                  )}
                </motion.div>
              </AnimatePresence>
            ) : (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex-1 flex flex-col items-center text-center justify-center py-4 sm:py-8"
              >
                <div className="w-16 h-16 bg-sun rounded-2xl flex items-center justify-center mb-6 border-2 border-ink">
                  <MessageCircle className="w-8 h-8 text-ink" />
                </div>
                <h3 ref={focusQuestion} tabIndex={-1} className="text-2xl font-bold text-earth-900 mb-3 leading-tight">
                  Já organizei suas respostas.
                </h3>
                <p className="text-[16px] text-earth-800 mb-8 font-medium max-w-sm">
                  Agora é só me enviar no WhatsApp para eu entender seu caso com mais clareza.
                </p>
                
                <div className="bg-white rounded-xl p-4 text-left border-2 border-ink w-full mb-8 text-[14px] text-earth-800 font-medium">
                  <div className="flex justify-between mb-2 pb-2 border-b border-ink/10">
                    <span>Preciso de:</span> <span className="font-bold text-earth-900 text-right max-w-[60%]">{answers.service}</span>
                  </div>
                  <div className="flex justify-between mb-2 pb-2 border-b border-ink/10">
                    <span>Oferta:</span> <span className="font-bold text-earth-900 text-right max-w-[60%]">{Array.isArray(answers.offerType) ? answers.offerType.join(', ') : answers.offerType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Prazo:</span> <span className="font-bold text-earth-900 text-right max-w-[60%]">{answers.timeframe}</span>
                  </div>
                </div>

                <button
                  onClick={handleWhatsAppRedirect}
                  className="w-full bg-sun text-ink border-2 border-ink hover:bg-white font-semibold text-[16px] px-8 py-4 transition-colors rounded-[10px] flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-5 h-5" /> Enviar mensagem no WhatsApp
                </button>
              </motion.div>
            )}
          </div>
    </motion.dialog>
  );
}
