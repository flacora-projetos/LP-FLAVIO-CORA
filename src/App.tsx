import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { QualificationModal, SERVICE_LABELS } from './components/QualificationModal';
import { ArrowRight, ArrowDown, Check, X as XIcon, MessageCircle } from 'lucide-react';

const images = {
  flavio: '/images/flavio.webp',
  prof1: '/images/prof1.webp',
  prof2: '/images/prof2.webp',
  prof3: '/images/prof3.webp',
  prof4: '/images/prof4.webp',
  avatarFernanda: '/images/avatarFernanda.webp',
  avatarSuzana: '/images/avatarSuzana.webp',
  avatarNathalia: '/images/avatarNathalia.webp',
  avatarKaryne: '/images/avatarKaryne.webp',
};

/* ---------- peças básicas ---------- */

const FadeIn = ({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string; key?: React.Key }) => {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/* Título que entra como carimbo (escala 1,06 → 1). */
const Stamp = ({ children, className = '', as = 'h2' }: { children: React.ReactNode; className?: string; as?: 'h1' | 'h2' }) => {
  const reduceMotion = useReducedMotion();
  const Tag = as === 'h1' ? motion.h1 : motion.h2;
  return (
    <Tag
      initial={reduceMotion ? false : { opacity: 0, scale: 1.06 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
      className={`titulo origin-left ${className}`}
    >
      {children}
    </Tag>
  );
};

const Pill = ({ children, tone = 'dark' }: { children: React.ReactNode; tone?: 'dark' | 'light' }) => (
  <span
    className={`rotulo inline-flex items-center rounded-full px-3.5 py-1.5 text-[12px] md:text-[13px] ${
      tone === 'dark' ? 'bg-white/14 text-white' : 'bg-ink text-white'
    }`}
    style={tone === 'dark' ? { backgroundColor: 'rgba(255,255,255,0.14)' } : undefined}
  >
    {children}
  </span>
);

const Signature = ({ dotClass = 'bg-sun', className = '' }: { dotClass?: string; className?: string }) => (
  <span className={`font-mono font-medium lowercase inline-flex items-center gap-2 ${className}`}>
    <span className={`inline-block w-2.5 h-2.5 rounded-full ${dotClass}`} aria-hidden="true" />
    flávio corá
  </span>
);

const CtaButton = ({
  children,
  onClick,
  variant = 'sun',
  className = '',
}: {
  children: React.ReactNode;
  onClick: () => void;
  variant?: 'sun' | 'ink' | 'ghost-dark' | 'ghost-light';
  className?: string;
}) => {
  const styles = {
    sun: 'bg-sun text-ink hover:bg-white',
    ink: 'bg-ink text-white hover:bg-ink-2',
    'ghost-dark': 'bg-transparent text-white border-2 border-white/40 hover:border-white',
    'ghost-light': 'bg-transparent text-ink border-2 border-ink hover:bg-ink hover:text-white',
  }[variant];
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 font-semibold text-[16px] px-7 py-4 rounded-[10px] transition-colors duration-200 active:translate-y-px ${styles} ${className}`}
    >
      {children}
    </button>
  );
};

/* ---------- momento espetáculo: o filtro sendo respondido ---------- */

const demoSteps = [
  { q: 'O que você procura?', options: ['Limpeza de pele', 'Avaliação', 'Só olhando preços'], pick: 1 },
  { q: 'Para quando?', options: ['Esta semana', 'Este mês', 'Ainda não sei'], pick: 0 },
  { q: 'Em qual região?', options: ['Centro', 'Zona Sul', 'Outra cidade'], pick: 1 },
];
const TICKS_PER_STEP = 3;
const CHAT_TICK = demoSteps.length * TICKS_PER_STEP;
const TOTAL_TICKS = CHAT_TICK + 5;

const FilterDemo = () => {
  const reduceMotion = useReducedMotion();
  const [tick, setTick] = useState(reduceMotion ? CHAT_TICK + 2 : 0);

  useEffect(() => {
    if (reduceMotion) {
      setTick(CHAT_TICK + 2);
      return;
    }
    const id = window.setInterval(() => setTick((t) => (t + 1) % TOTAL_TICKS), 1050);
    return () => window.clearInterval(id);
  }, [reduceMotion]);

  const inChat = tick >= CHAT_TICK;
  const stepIndex = Math.min(Math.floor(tick / TICKS_PER_STEP), demoSteps.length - 1);
  const picked = tick % TICKS_PER_STEP >= 1;
  const step = demoSteps[stepIndex];

  return (
    <div className="relative mx-auto w-[280px] sm:w-[300px]" aria-label="Exemplo ilustrativo de uma página de qualificação sendo respondida" role="img">
      <div className="rounded-[44px] bg-black p-[10px] sombra-dura" style={{ boxShadow: '14px 16px 0 #f2cc3d' }}>
        <div className="rounded-[36px] bg-[#f4f3ef] h-[540px] overflow-hidden flex flex-col">
          <div className="h-7 flex justify-center items-end pb-1">
            <div className="w-20 h-4 rounded-full bg-black" />
          </div>
          <AnimatePresence mode="wait" initial={false}>
            {!inChat ? (
              <motion.div
                key={`q-${stepIndex}`}
                initial={reduceMotion ? false : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.25 }}
                className="flex-1 flex flex-col px-5 pt-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="rotulo text-[10px] text-mute-light">Pergunta {stepIndex + 1} de 3</span>
                  <span className="rotulo text-[10px] text-mute-light">sua marca</span>
                </div>
                <div className="h-1.5 bg-black/10 rounded-full mb-6 overflow-hidden">
                  <div className="h-full bg-ink transition-all duration-500" style={{ width: `${((stepIndex + (picked ? 1 : 0)) / 3) * 100}%` }} />
                </div>
                <p className="font-semibold text-[21px] leading-tight text-ink mb-5">{step.q}</p>
                <div className="flex flex-col gap-2.5">
                  {step.options.map((opt, i) => {
                    const on = picked && i === step.pick;
                    return (
                      <div
                        key={opt}
                        className={`rounded-xl border-2 px-4 py-3 text-[15px] font-semibold flex items-center justify-between transition-colors duration-200 ${
                          on ? 'bg-sun border-ink text-ink' : 'bg-white border-black/10 text-ink'
                        }`}
                      >
                        {opt}
                        {on && <Check className="w-4 h-4" strokeWidth={3} />}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="chat"
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="flex-1 flex flex-col"
              >
                <div className="bg-ink text-white px-4 py-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/15" />
                  <div>
                    <p className="text-[14px] font-semibold leading-tight">Seu atendimento</p>
                    <p className="text-[11px] text-mute-dark">online</p>
                  </div>
                </div>
                <div className="flex-1 flex flex-col justify-end p-4 gap-2">
                  <motion.div
                    initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.25 }}
                    className="self-end max-w-[92%] bg-pale rounded-2xl rounded-br-sm px-4 py-3 text-[13.5px] leading-relaxed text-ink shadow-sm"
                  >
                    <p className="mb-2">Olá! Vim pelo anúncio e respondi o filtro.</p>
                    <p><b>Procuro:</b> Avaliação</p>
                    <p><b>Para quando:</b> Esta semana</p>
                    <p><b>Região:</b> Zona Sul</p>
                    <p className="text-right text-[10px] text-mute-light mt-1 numeros">09:41</p>
                  </motion.div>
                </div>
                <div className="px-3 pb-4 flex items-center gap-2">
                  <div className="flex-1 bg-white rounded-full px-4 py-2.5 text-[13px] text-mute-light border border-black/10">Mensagem pronta</div>
                  <div className="w-10 h-10 rounded-full bg-sun flex items-center justify-center border-2 border-ink">
                    <ArrowRight className="w-4 h-4 text-ink" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <p className="rotulo text-[11px] text-mute-dark text-center mt-6">exemplo ilustrativo</p>
    </div>
  );
};

/* ---------- seletor de letras (só na prévia: ?previa=1) ---------- */

const FontPicker = () => {
  const [show] = useState(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('previa'));
  const [font, setFont] = useState('a');
  useEffect(() => {
    if (font === 'a') document.documentElement.removeAttribute('data-fonte');
    else document.documentElement.setAttribute('data-fonte', font);
  }, [font]);
  if (!show) return null;
  const opts = [
    { id: 'a', label: 'A · Anton' },
    { id: 'b', label: 'B · Archivo' },
    { id: 'c', label: 'C · Bricolage' },
  ];
  return (
    <div className="fixed left-3 bottom-24 md:bottom-6 z-[70] bg-white text-ink rounded-xl border-2 border-ink p-2 flex gap-1 sombra-dura-sm">
      <span className="rotulo text-[10px] self-center px-1">Letra</span>
      {opts.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => setFont(o.id)}
          className={`rotulo text-[11px] px-2 py-1.5 rounded-md ${font === o.id ? 'bg-sun' : 'hover:bg-paper'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
};

/* ---------- página ---------- */

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalCtaLabel, setModalCtaLabel] = useState('');
  const [presetService, setPresetService] = useState<string | undefined>(undefined);

  const openModal = (ctaLabel: string, service?: string) => {
    setModalCtaLabel(ctaLabel);
    setPresetService(service);
    setIsModalOpen(true);
  };

  const handleModalComplete = (answers: Record<string, string | string[]>) => {
    const list = (value: string | string[] | undefined) => {
      if (!value || (Array.isArray(value) && value.length === 0)) return '• Não informado';
      if (Array.isArray(value)) return value.map((v) => `• ${v}`).join('\n');
      return `• ${value}`;
    };
    const single = (value: string | string[] | undefined) => {
      if (!value) return 'Não informado';
      return Array.isArray(value) ? value.join(', ') : value;
    };

    const businessLine = answers.businessName ? `*Negócio:* ${answers.businessName}\n` : '*Negócio:* não informado\n';
    const phoneLine = answers.phone ? `*WhatsApp informado:* ${answers.phone}\n` : '';
    const service = single(answers.service);
    const closing =
      service === SERVICE_LABELS.landing
        ? 'Quero entender como uma landing page poderia funcionar no meu caso.'
        : service === SERVICE_LABELS.filter
          ? 'Quero entender como uma página de qualificação poderia funcionar no meu caso.'
          : 'Quero entender qual página faz mais sentido no meu caso.';

    const text = `Olá! Vim pela página e respondi o filtro.

*Resumo do pedido*

*Nome:* ${answers.name || 'Não informado'}
${businessLine}${phoneLine}
*O que preciso*
${list(answers.service)}

*Tipo de oferta*
${list(answers.offerType)}

*Onde anuncia hoje*
${list(answers.currentAds)}

*Principais problemas hoje*
${list(answers.mainProblem)}

*Prazo desejado*
${single(answers.timeframe)}

${closing}`;

    window.open(`https://wa.me/5562999465725?text=${encodeURIComponent(text)}`, '_blank');
    setIsModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-paper font-sans text-ink selection:bg-sun selection:text-ink">
      <QualificationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onComplete={handleModalComplete}
        ctaLabel={modalCtaLabel}
        presetService={presetService}
      />
      <FontPicker />

      {/* Barra do topo */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-ink/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-5 md:px-6 h-14 md:h-16 flex items-center justify-between">
          <a href="#topo" className="text-white text-[15px]">
            <Signature />
          </a>
          <div className="flex items-center gap-5 md:gap-8">
            <a href="#servicos" className="hidden md:inline text-white/80 hover:text-sun text-sm font-medium transition-colors">Serviços</a>
            <a href="#como-funciona" className="hidden sm:inline text-white/80 hover:text-sun text-sm font-medium transition-colors">Como funciona</a>
            <a href="#preco" className="hidden md:inline text-white/80 hover:text-sun text-sm font-medium transition-colors">Preço</a>
            <button
              type="button"
              onClick={() => openModal('Falar comigo')}
              className="bg-sun text-ink font-semibold text-[13px] md:text-sm px-4 py-2 rounded-lg hover:bg-white transition-colors"
            >
              Falar comigo
            </button>
          </div>
        </div>
      </nav>

      <main id="topo" className="pt-14 md:pt-16 pb-20 md:pb-0">
        {/* 1. Abertura (preto) */}
        <section className="fundo-preto text-white px-5 md:px-6 pt-12 md:pt-20 pb-16 md:pb-24 overflow-hidden">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.25fr_0.75fr] gap-12 lg:gap-10 items-center">
            <div>
              <FadeIn>
                <Pill>Páginas para quem anuncia</Pill>
              </FadeIn>
              <Stamp as="h1" className="text-[44px] sm:text-[60px] lg:text-[80px] mt-6 mb-6">
                O anúncio traz gente.
                <br />
                A página separa <span className="caixa">quem quer comprar.</span>
              </Stamp>
              <FadeIn delay={0.1}>
                <p className="text-[18px] md:text-[21px] text-white/85 leading-relaxed max-w-[560px] mb-4">
                  Eu crio páginas de qualificação para WhatsApp e landing pages sob medida para a sua oferta. O contato chega com contexto, e não só com um "oi, quanto custa?".
                </p>
                <p className="rotulo text-[13px] text-sun mb-9 numeros">A partir de R$ 500 · conforme a complexidade</p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <CtaButton onClick={() => openModal('Hero: Quero minha página')}>
                    Quero minha página <ArrowRight className="w-5 h-5" />
                  </CtaButton>
                  <a
                    href="#servicos"
                    className="inline-flex items-center justify-center gap-2 font-semibold text-[16px] px-7 py-4 rounded-[10px] border-2 border-white/40 hover:border-white transition-colors"
                  >
                    Ver os dois serviços <ArrowDown className="w-4 h-4" />
                  </a>
                </div>
              </FadeIn>
            </div>
            <FadeIn delay={0.15} className="lg:justify-self-end">
              <FilterDemo />
            </FadeIn>
          </div>
        </section>

        {/* 2. Serviços (claro) */}
        <section id="servicos" className="no-claro bg-paper px-5 md:px-6 py-20 md:py-28 scroll-mt-16">
          <div className="max-w-6xl mx-auto">
            <FadeIn><Pill tone="light">O que eu faço</Pill></FadeIn>
            <Stamp className="text-[40px] sm:text-[52px] lg:text-[64px] mt-5 mb-4 max-w-4xl">
              Dois serviços. <span className="caixa">Feitos por mim.</span>
            </Stamp>
            <FadeIn delay={0.05}>
              <p className="text-[18px] md:text-[20px] text-mute-light max-w-2xl mb-12 leading-relaxed">
                Os dois começam a partir de R$ 500. O valor final depende de quantas páginas, perguntas e integrações o seu caso pede.
              </p>
            </FadeIn>

            <div className="grid md:grid-cols-2 gap-8 md:gap-10">
              {[
                {
                  n: '01',
                  key: 'filter' as const,
                  title: 'Página de qualificação para WhatsApp',
                  text: 'Uma página com perguntas rápidas entre o anúncio e o seu WhatsApp. A pessoa responde antes de chamar, e a conversa já começa com o que você precisa saber.',
                  items: [
                    'Até 6 perguntas pensadas para o seu negócio',
                    'Mensagem pronta no WhatsApp com as respostas',
                    'Pixel da Meta e envio pelo servidor, com o evento de Lead para a campanha aprender',
                    'Feita primeiro para o celular, leve e rápida',
                  ],
                  fit: 'Para quem anuncia e atende pelo WhatsApp.',
                  cta: 'Quero a de qualificação',
                },
                {
                  n: '02',
                  key: 'landing' as const,
                  title: 'Landing page sob medida',
                  text: 'Uma página para apresentar uma oferta, um serviço ou um evento, com o texto organizado e um caminho só até o contato.',
                  items: [
                    'Texto da oferta organizado para quem chega do anúncio',
                    'Visual sob medida para a sua marca',
                    'Botão direto para o seu WhatsApp',
                    'Pixel da Meta e Google Analytics configurados',
                  ],
                  fit: 'Para lançamento, campanha, serviço novo ou quem ainda não tem site.',
                  cta: 'Quero a landing page',
                },
              ].map((s, i) => (
                <FadeIn key={s.n} delay={i * 0.1} className="h-full">
                  <article className="h-full bg-white rounded-[22px] border-2 border-ink sombra-dura flex flex-col overflow-hidden">
                    <header className="bg-ink text-white px-6 md:px-8 py-5 flex items-baseline justify-between gap-4">
                      <span className="titulo text-sun text-[40px] leading-none numeros">{s.n}</span>
                      <span className="rotulo text-[12px] text-mute-dark numeros">a partir de R$ 500</span>
                    </header>
                    <div className="px-6 md:px-8 py-7 flex flex-col flex-1">
                      <h3 className="titulo text-[28px] md:text-[32px] mb-3">{s.title}</h3>
                      <p className="text-[16.5px] leading-relaxed text-mute-light mb-6">{s.text}</p>
                      <ul className="flex flex-col gap-3 mb-6">
                        {s.items.map((it) => (
                          <li key={it} className="flex gap-3 text-[16px] leading-snug">
                            <span className="mt-0.5 w-5 h-5 rounded-[5px] bg-sun border-2 border-ink flex items-center justify-center shrink-0">
                              <Check className="w-3 h-3" strokeWidth={3.5} />
                            </span>
                            <span className="font-medium">{it}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="font-serif text-[18px] text-ink mb-6">{s.fit}</p>
                      <CtaButton
                        variant="ink"
                        className="mt-auto w-full"
                        onClick={() => openModal(`Serviço: ${s.cta}`, SERVICE_LABELS[s.key])}
                      >
                        {s.cta} <ArrowRight className="w-5 h-5" />
                      </CtaButton>
                    </div>
                  </article>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Problema (preto), com o "como era" riscado */}
        <section className="fundo-preto text-white px-5 md:px-6 py-20 md:py-28">
          <div className="max-w-6xl mx-auto">
            <FadeIn><Pill>O problema</Pill></FadeIn>
            <Stamp className="text-[40px] sm:text-[52px] lg:text-[64px] mt-5 mb-5 max-w-4xl">
              Nem toda conversa no WhatsApp é <span className="caixa">um bom contato.</span>
            </Stamp>
            <FadeIn delay={0.05}>
              <p className="text-[18px] md:text-[20px] text-white/80 max-w-2xl mb-12 leading-relaxed">
                A campanha gera mensagens, mas muita gente chega sem dizer o que quer, só pergunta o preço e some. Quem atende perde tempo descobrindo o básico.
              </p>
            </FadeIn>

            <div className="grid md:grid-cols-2 gap-6 md:gap-8">
              <FadeIn className="rounded-[22px] border border-white/15 bg-white/[0.04] p-6 md:p-8">
                <p className="rotulo text-[12px] text-mute-dark mb-5">Como chega hoje</p>
                <ul className="flex flex-col gap-3 text-[20px] md:text-[22px]">
                  {['oi', 'quanto custa?', 'vi o anúncio', 'tem horário?'].map((m) => (
                    <li key={m}>
                      <span className="text-[#8c867b] line-through decoration-risk decoration-[3px]">{m}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-[15px] text-mute-dark mt-6">Sem nome do serviço, sem prazo, sem região.</p>
              </FadeIn>
              <FadeIn delay={0.1} className="rounded-[22px] bg-sun text-ink p-6 md:p-8 border-2 border-sun">
                <p className="rotulo text-[12px] text-mute-light mb-5">Como chega com o filtro</p>
                <div className="bg-white rounded-2xl p-5 text-[16px] leading-relaxed sombra-dura-sm border-2 border-ink">
                  <p className="mb-2">Olá! Vim pelo anúncio e respondi o filtro.</p>
                  <p><b>Serviço:</b> Limpeza residencial</p>
                  <p><b>Para quando:</b> Esta semana</p>
                  <p><b>Orçamento:</b> R$ 300 a R$ 500</p>
                  <p><b>Melhor horário:</b> Manhã</p>
                </div>
                <p className="rotulo text-[11px] text-mute-light mt-4">exemplo ilustrativo</p>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* 4. Como funciona (amarelo cheio, a virada) */}
        <section id="como-funciona" className="no-claro bg-sun text-ink px-5 md:px-6 py-20 md:py-28 scroll-mt-16 relative overflow-hidden">
          <span
            aria-hidden="true"
            className="titulo absolute -right-6 -top-10 text-[260px] md:text-[420px] leading-none text-sun-deep/55 select-none pointer-events-none numeros"
          >
            5
          </span>
          <div className="max-w-6xl mx-auto relative">
            <FadeIn><Pill tone="light">Como funciona</Pill></FadeIn>
            <Stamp className="text-[40px] sm:text-[52px] lg:text-[64px] mt-5 mb-12 max-w-4xl">
              Do clique à conversa, <span className="caixa caixa-preta">em 5 passos.</span>
            </Stamp>
            <ol className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-5">
              {[
                { t: 'Clique', d: 'A pessoa clica no seu anúncio do Instagram ou do Facebook.' },
                { t: 'Página', d: 'Abre uma página rápida, focada na sua oferta.' },
                { t: 'Perguntas', d: 'Responde perguntas simples, com poucos toques.' },
                { t: 'Sinal', d: 'A página avisa a Meta que ali teve um Lead, e a campanha aprende com quem respondeu.' },
                { t: 'WhatsApp', d: 'O WhatsApp abre com a mensagem pronta. A pessoa só precisa enviar.' },
              ].map((s, i) => (
                <FadeIn key={s.t} delay={i * 0.06} className="h-full">
                  <li className="h-full bg-white rounded-[18px] border-2 border-ink p-5 sombra-dura-sm list-none">
                    <span className="titulo text-[44px] leading-none block mb-3 numeros">{String(i + 1).padStart(2, '0')}</span>
                    <h3 className="font-semibold text-[19px] mb-1.5">{s.t}</h3>
                    <p className="text-[15px] leading-relaxed text-mute-light">{s.d}</p>
                  </li>
                </FadeIn>
              ))}
            </ol>
            <FadeIn delay={0.2}>
              <p className="mt-10 text-[17px] md:text-[18px] max-w-3xl leading-relaxed font-medium">
                O envio continua sendo da pessoa: a página não manda mensagem sozinha. Ela organiza o que a pessoa respondeu e entrega pronto para você atender.
              </p>
            </FadeIn>
          </div>
        </section>

        {/* 5. Perguntas de exemplo (claro, bilhete) */}
        <section className="no-claro bg-paper px-5 md:px-6 py-20 md:py-28">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1fr] gap-12 items-center">
            <div>
              <FadeIn><Pill tone="light">As perguntas</Pill></FadeIn>
              <Stamp className="text-[38px] sm:text-[48px] lg:text-[58px] mt-5 mb-5">
                Perguntas simples que separam <span className="marca-texto">curiosos</span> de oportunidades.
              </Stamp>
              <FadeIn delay={0.05}>
                <p className="text-[18px] md:text-[19px] text-mute-light leading-relaxed max-w-xl">
                  Cada negócio tem as suas. A gente escolhe junto o que você precisa saber antes de atender, sem deixar o caminho longo ou cansativo.
                </p>
              </FadeIn>
            </div>
            <FadeIn delay={0.1}>
              <div className="relative bg-white px-7 md:px-10 pt-12 pb-8 -rotate-2 shadow-[10px_12px_0_rgba(28,27,25,0.9)] max-w-[520px] mx-auto">
                <span aria-hidden="true" className="absolute -top-3 left-1/2 -translate-x-1/2 w-32 h-7 bg-sun/80 rotate-1" />
                <ol className="flex flex-col gap-4">
                  {[
                    'Qual serviço você procura?',
                    'Em qual cidade você está?',
                    'Para quando precisa do atendimento?',
                    'Qual o seu nível de urgência?',
                    'Sua empresa já anuncia na internet?',
                    'Qual o seu orçamento aproximado?',
                  ].map((p, i) => (
                    <li key={p} className="flex gap-4 items-baseline border-b border-black/10 pb-3 last:border-0">
                      <span className="font-mono text-[13px] text-mute-light numeros">{String(i + 1).padStart(2, '0')}</span>
                      <span className="text-[18px] font-semibold leading-snug">{p}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* 6. Para quem é (preto) */}
        <section id="para-quem-e" className="fundo-preto text-white px-5 md:px-6 py-20 md:py-28 overflow-hidden scroll-mt-16">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-14 items-center">
            <div>
              <FadeIn><Pill>Para quem é</Pill></FadeIn>
              <Stamp className="text-[40px] sm:text-[52px] lg:text-[60px] mt-5 mb-8">
                Para quem anuncia e <span className="caixa">atende pelo WhatsApp.</span>
              </Stamp>
              <ul className="flex flex-col gap-0 border-t border-white/15 mb-10">
                {[
                  'Prestadores de serviço em geral',
                  'Clínicas de saúde e estética',
                  'Corretores e imobiliárias',
                  'Cursos e eventos',
                  'Campanhas de promoção específica',
                  'Empresas com muita mensagem para responder',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-4 py-3.5 border-b border-white/15 text-[17px] md:text-[18px] font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-sun shrink-0" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <CtaButton onClick={() => openModal('Ver se serve para meu negócio')}>
                Ver se serve para o meu negócio <ArrowRight className="w-5 h-5" />
              </CtaButton>
            </div>
            <FadeIn delay={0.15}>
              <div className="grid grid-cols-2 gap-4 max-w-[460px] mx-auto">
                {[
                  { src: images.prof1, r: '-rotate-3', label: 'clínica' },
                  { src: images.prof2, r: 'rotate-2 translate-y-6', label: 'serviço' },
                  { src: images.prof3, r: 'rotate-1', label: 'imóveis' },
                  { src: images.prof4, r: '-rotate-2 translate-y-6', label: 'cursos' },
                ].map((p) => (
                  <figure key={p.src} className={`bg-white p-2.5 pb-3 ${p.r} shadow-[8px_10px_0_rgba(0,0,0,0.6)]`}>
                    <img src={p.src} alt="" loading="lazy" className="w-full aspect-square object-cover" />
                    <figcaption className="font-serif text-ink text-[15px] mt-2 px-1">{p.label}</figcaption>
                  </figure>
                ))}
              </div>
            </FadeIn>
          </div>
        </section>

        {/* 7. Quem faz (claro) */}
        <section className="no-claro bg-paper px-5 md:px-6 py-20 md:py-28">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-[0.8fr_1.2fr] gap-12 lg:gap-16 items-center">
            <FadeIn className="order-2 lg:order-1">
              <figure className="bg-white p-3 pb-4 rotate-[-3deg] shadow-[12px_14px_0_#1c1b19] max-w-[360px] mx-auto">
                <img src={images.flavio} alt="Flávio Corá" loading="lazy" className="w-full aspect-[4/5] object-cover" />
                <figcaption className="font-serif text-[19px] mt-3 px-1 flex items-center justify-between">
                  flávio corá
                  <span className="rotulo text-[11px] text-mute-light">quem faz</span>
                </figcaption>
              </figure>
            </FadeIn>
            <div className="order-1 lg:order-2">
              <FadeIn><Pill tone="light">Quem faz</Pill></FadeIn>
              <Stamp className="text-[40px] sm:text-[52px] lg:text-[62px] mt-5 mb-6">
                Quem monta a sua página <span className="caixa">sou eu.</span>
              </Stamp>
              <FadeIn delay={0.05}>
                <div className="text-[18px] md:text-[19px] leading-relaxed text-ink/85 max-w-xl space-y-4">
                  <p>
                    Eu construo sistemas, automações e páginas para empresas que anunciam. Cada página sai do jeito que o seu atendimento precisa, não de um modelo igual para todo mundo.
                  </p>
                  <p>
                    Você fala direto comigo no WhatsApp, do primeiro oi até a página no ar.
                  </p>
                </div>
                <a
                  href="https://wa.me/5562999465725"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-8 font-mono text-[17px] font-semibold border-b-[3px] border-sun hover:bg-sun transition-colors numeros"
                >
                  <MessageCircle className="w-5 h-5" /> (62) 99946-5725
                </a>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* 8. Depoimentos (preto) */}
        <section className="fundo-preto text-white px-5 md:px-6 py-20 md:py-28">
          <div className="max-w-6xl mx-auto">
            <FadeIn><Pill>Quem já usou</Pill></FadeIn>
            <Stamp className="text-[38px] sm:text-[50px] lg:text-[60px] mt-5 mb-12 max-w-4xl">
              O que dizem <span className="caixa">depois que a página entra no ar.</span>
            </Stamp>
            <div className="grid sm:grid-cols-2 gap-6">
              {[
                { quote: 'As páginas ficaram lindas, gostei muito e vou indicar seu trabalho para meus clientes de tráfego, parabéns!', name: 'Fernanda Corá', role: 'CEO Dácora', avatar: images.avatarFernanda },
                { quote: 'Gostei demais, muito lindo, tá chegando um pessoal bem mais qualificado, obrigado!', name: 'Suzana Santos', role: 'Estomaterapeuta · Laserterapeuta', avatar: images.avatarSuzana },
                { quote: 'Que maravilha, ficou show demais, vamos começar as campanhas amanhã mesmo', name: 'Nathália', role: 'CEO Verde Verduras', avatar: images.avatarNathalia },
                { quote: 'Eu tô encantada! Vamos para Google e Instagram? Ficou belíssimo. Gente, será que eu vou conseguir dormir direito? Eu fiquei empolgada demais!', name: 'Karyne Magalhães', role: 'Especialista em Halitose', avatar: images.avatarKaryne },
              ].map((t, i) => (
                <FadeIn key={t.name} delay={i * 0.06} className="h-full">
                  <figure className="h-full bg-white text-ink rounded-[18px] p-6 md:p-7 flex flex-col" style={{ boxShadow: '8px 10px 0 #f2cc3d' }}>
                    <blockquote className="text-[17px] leading-relaxed flex-1 mb-6">"{t.quote}"</blockquote>
                    <figcaption className="flex items-center gap-3 pt-4 border-t border-black/10">
                      <img src={t.avatar} alt="" loading="lazy" className="w-11 h-11 rounded-full object-cover bg-paper shrink-0" />
                      <div>
                        <p className="font-semibold text-[15px] leading-tight">{t.name}</p>
                        <p className="text-[13px] text-mute-light mt-0.5">{t.role}</p>
                      </div>
                    </figcaption>
                  </figure>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* 9. Preço (claro) */}
        <section id="preco" className="no-claro bg-paper px-5 md:px-6 py-20 md:py-28 scroll-mt-16">
          <div className="max-w-6xl mx-auto">
            <FadeIn><Pill tone="light">Quanto custa</Pill></FadeIn>
            <div className="grid lg:grid-cols-[1fr_1fr] gap-12 items-end mt-6 mb-12">
              <Stamp className="text-[34px] sm:text-[40px]">
                A partir de
                <span className="block mt-4 text-[96px] sm:text-[140px] lg:text-[168px] leading-[1.15] numeros">
                  <span className="caixa">R$ 500</span>
                </span>
              </Stamp>
              <FadeIn delay={0.05}>
                <p className="text-[18px] md:text-[20px] leading-relaxed text-ink/85 max-w-lg">
                  Vale para os dois serviços. O preço sobe conforme a complexidade: número de páginas, de perguntas e de integrações. O orçamento sai pelo WhatsApp, depois que eu entendo o seu caso.
                </p>
              </FadeIn>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <FadeIn className="bg-white rounded-[18px] border-2 border-ink p-6 md:p-8 sombra-dura-sm">
                <p className="rotulo text-[12px] mb-4">Entra no trabalho</p>
                <ul className="flex flex-col gap-3 text-[16.5px]">
                  {[
                    'Página feita para a sua oferta, primeiro no celular',
                    'Texto organizado para quem chega do anúncio',
                    'Botão ou mensagem pronta para o seu WhatsApp',
                    'Pixel da Meta configurado (e eventos de Lead, na página de qualificação)',
                    'Orientação para usar a página nas campanhas',
                  ].map((t) => (
                    <li key={t} className="flex gap-3"><Check className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={3} />{t}</li>
                  ))}
                </ul>
              </FadeIn>
              <FadeIn delay={0.08} className="rounded-[18px] border-2 border-dashed border-ink/40 p-6 md:p-8">
                <p className="rotulo text-[12px] mb-4 text-mute-light">Não entra</p>
                <ul className="flex flex-col gap-3 text-[16.5px] text-mute-light">
                  {[
                    'Gestão dos anúncios',
                    'CRM ou sistema de atendimento',
                    'Robô que conversa no WhatsApp',
                    'Envio automático de mensagens',
                  ].map((t) => (
                    <li key={t} className="flex gap-3"><XIcon className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={2.5} />{t}</li>
                  ))}
                </ul>
                <p className="mt-6 text-[15px] text-ink/80 leading-relaxed">
                  Precisa de alguém para cuidar dos anúncios? Eu indico a{' '}
                  <a href="https://www.dacora.com.br/" target="_blank" rel="noopener noreferrer" className="font-semibold underline decoration-sun decoration-[3px] underline-offset-4 hover:bg-sun">
                    Dácora
                  </a>
                  , agência parceira.
                </p>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* 10. Fecho (amarelo) */}
        <section className="no-claro bg-sun text-ink px-5 md:px-6 py-20 md:py-28 text-center">
          <div className="max-w-4xl mx-auto">
            <Stamp className="text-[44px] sm:text-[60px] lg:text-[76px] mb-6 origin-center">
              Me conta o que você anuncia. <span className="caixa caixa-preta">Eu te digo qual página faz sentido.</span>
            </Stamp>
            <FadeIn delay={0.05}>
              <p className="text-[18px] md:text-[20px] mb-10 max-w-2xl mx-auto leading-relaxed">
                Responda algumas perguntas rápidas e me mande no WhatsApp. Eu respondo com o caminho e o orçamento.
              </p>
              <CtaButton variant="ink" className="w-full sm:w-auto text-[17px] px-9 py-5" onClick={() => openModal('Fecho: Quero minha página')}>
                Quero minha página <ArrowRight className="w-5 h-5" />
              </CtaButton>
            </FadeIn>
          </div>
        </section>

        <footer className="bg-ink text-white px-5 md:px-6 py-10">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-4 md:items-center md:justify-between text-[14px]">
            <Signature className="text-[15px] opacity-80" />
            <p className="text-mute-dark">Páginas de qualificação e landing pages · <span className="numeros">(62) 99946-5725</span></p>
            <a href="/privacidade" className="text-mute-dark hover:text-sun underline underline-offset-2">Política de Privacidade e LGPD</a>
          </div>
        </footer>
      </main>

      {/* Barra fixa no celular */}
      <div className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-ink/95 backdrop-blur-md border-t border-white/10 px-4 py-3">
        <button
          type="button"
          onClick={() => openModal('CTA Sticky Mobile')}
          className="w-full bg-sun text-ink font-semibold py-3.5 rounded-[10px] text-[16px] flex items-center justify-center gap-2 active:translate-y-px"
        >
          Quero minha página <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Botão flutuante (computador) */}
      <button
        type="button"
        aria-label="Falar no WhatsApp"
        onClick={() => openModal('Botão Flutuante')}
        className="hidden md:flex fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-sun text-ink border-2 border-ink items-center justify-center sombra-dura-sm hover:bg-white transition-colors"
      >
        <svg viewBox="0 0 24 24" width="26" height="26" className="fill-current" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
        </svg>
      </button>
    </div>
  );
}
