import React, { useState, useEffect } from "react";
import { 
  Cpu, 
  Search, 
  FileText, 
  Zap, 
  Check, 
  Loader2, 
  Download, 
  Copy, 
  ExternalLink, 
  Target, 
  Hash, 
  Globe, 
  X,
  ChevronRight,
  Star,
  Quote,
  Users,
  ShieldCheck,
  TrendingUp,
  Sparkles,
  ChevronDown
} from "lucide-react";
import { GoogleGenAI } from "@google/genai";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "./lib/utils";
import { 
  GenerationResult, 
  SEOSection, 
  ProgressStep, 
  WordCountOption,
  Source
} from "./types";

import { generateAIContent } from "./services/gemini";

const WORD_COUNT_OPTIONS: WordCountOption[] = [
  { label: "0-300", value: "0-300 words" },
  { label: "300-800", value: "300-800 words" },
  { label: "800-1500", value: "800-1500 words" },
  { label: "1500-2400", value: "1500-2400 words" },
  { label: "2400-3500", value: "2400-3500 words" },
  { label: "3500+", value: "more than 3500 words" },
];

const FAQS_DATA = [
  {
    question: "What is AI Overview Writer?",
    answer: "AI Overview Writer is an advanced content synthesis platform that helps you create professional, research-backed articles and SEO overviews in seconds. It's designed to streamline your content creation process by combining real-time research with powerful AI writing."
  },
  {
    question: "How does this website help me?",
    answer: "This website saves you hours of manual research and writing. By automatically analyzing top search results and generating high-quality content tailored to your needs, it allows you to focus on strategy while we handle the heavy lifting of drafting."
  },
  {
    question: "What can I do with the AI Overview Writer?",
    answer: "You can generate full articles, optimized meta tags, key facts, and even suggested keywords for any topic. Whether you're building a blog, creating marketing copy, or doing academic research, our tool provides the perfect starting point."
  },
  {
    question: "Who is this tool designed for?",
    answer: "It's perfect for bloggers, SEO professionals, digital marketers, and business owners who need to produce high-quality, authoritative content quickly and efficiently without sacrificing accuracy or depth."
  },
  {
    question: "How does the AI research my topic?",
    answer: "The tool performs real-time Google searches to find the most relevant and authoritative sources available. It then synthesizes this data to ensure your content is backed by current information and diverse perspectives."
  },
  {
    question: "Can I customize the output to my needs?",
    answer: "Yes! You have full control over the target length, the number of headings (H2, H3, H4), and specific target keywords. This ensures the generated content matches your desired structure and SEO goals perfectly."
  },
  {
    question: "Is the content generated unique?",
    answer: "Absolutely. The AI generates original content based on its analysis of multiple sources. This ensures your articles are unique, plagiarism-free, and tailored specifically to the parameters you provide."
  },
  {
    question: "How do I export my finished articles?",
    answer: "You can copy your content directly to your clipboard with one click or export it as a professionally formatted Markdown file, which is compatible with most modern CMS platforms like WordPress, Ghost, or Medium."
  },
  {
    question: "What makes this tool different from other AI writers?",
    answer: "Unlike generic AI models, our tool is specifically optimized for SEO and uses real-time search data. This means your content isn't just well-written—it's also accurate, up-to-date, and structured to rank on search engines."
  },
  {
    question: "How can I get the best results from the tool?",
    answer: "For the best results, provide a clear and specific topic along with 3-5 highly relevant keywords. Setting a logical heading structure (like having H3s under H2s) also helps the AI organize the information more effectively for your readers."
  },
  {
    question: "Does the content pass plagiarism checks?",
    answer: "Yes. Our AI synthesizes information into entirely new sentences and structures. While it draws facts from sources, the phrasing is original, allowing it to pass standard plagiarism detection tools like Copyscape or Grammarly."
  },
  {
    question: "Will search engines detect this as AI content?",
    answer: "Our engine uses advanced natural language processing to mimic human writing styles. While no AI can guarantee 100% 'invisibility' to every detector, our focus on factual synthesis and varied sentence structure helps produce content that feels organic and high-quality."
  },
  {
    question: "How do you avoid a 'robotic' or repetitive tone?",
    answer: "We use specific prompting techniques that encourage linguistic variety and 'burstiness.' By instructing the AI to avoid common AI clichés and repetitive transition words, we ensure the tone remains professional yet engaging."
  },
  {
    question: "How do you prevent generic or surface-level answers?",
    answer: "The tool is grounded in real-time search data. Instead of relying solely on pre-trained knowledge, it pulls specific facts, statistics, and current details from the web, which forces the output to be detailed and substantive rather than generic."
  },
  {
    question: "Is the content factually accurate?",
    answer: "Accuracy is our priority. By citing real-time sources and providing links to the original data, we allow you to verify every claim. However, we always recommend a quick 'fact-check' for highly technical or sensitive topics."
  },
  {
    question: "Can I adjust the 'Voice' or 'Tone' of the writing?",
    answer: "While the default is a professional SEO tone, you can influence the output by the keywords and topics you provide. For example, using more conversational keywords will nudge the AI toward a more approachable style."
  },
  {
    question: "Does the AI repeat the same information in different sections?",
    answer: "Our synthesis logic includes a 'contextual memory' that tracks what has already been written. This significantly reduces redundancy and ensures that each heading covers new ground within the topic."
  },
  {
    question: "How does it handle complex or niche technical topics?",
    answer: "Because it searches the live web, it can find specialized documentation and industry-specific articles. This allows it to handle niche topics much better than a standard AI that might not have been trained on recent technical developments."
  },
  {
    question: "What should I do if the tone feels too formal?",
    answer: "We recommend a 'Human-in-the-loop' approach. Use the AI to build the heavy structural and factual foundation, then spend 5-10 minutes adding your personal anecdotes or brand-specific flair to 'humanize' the final piece."
  },
  {
    question: "Does it use 'hallucinations' or make up fake facts?",
    answer: "By using 'Grounding' (connecting the AI to real search results), we drastically reduce the risk of hallucinations. The AI is instructed to only use information found in the search snippets, making it one of the most reliable writers available."
  }
];

const PROGRESS_STEPS: ProgressStep[] = [
  { id: 'search', label: 'Searching Google', icon: Globe },
  { id: 'analyze', label: 'Analyzing Content', icon: Search },
  { id: 'reason', label: 'Logical Reasoning', icon: Cpu },
  { id: 'draft', label: 'Drafting Article', icon: FileText },
  { id: 'optimize', label: 'SEO Optimization', icon: Zap },
];

const SEO_CHEAT_SHEET: SEOSection[] = [
  {
    title: "Keyword Research",
    items: [
      "Target one primary keyword per page",
      "Prefer low-competition + long-tail keywords",
      "Match keywords with user intent (Informational, Transactional)",
      "Check search volume & trends using Google Trends"
    ]
  },
  {
    title: "Content Quality",
    items: [
      "Aim for 1000+ words of helpful, unique content",
      "Use short paragraphs, bullets, and sub-headings",
      "Make it human-first, accurate, and actionable",
      "Add facts, numbers, and real-world examples"
    ]
  },
  {
    title: "On-Page Optimization",
    items: [
      "Include keyword in the first 100 words",
      "Optimize Meta Titles and Descriptions (pixel width focus)",
      "Use descriptive Alt text for all images",
      "Internal linking to relevant high-authority pages"
    ]
  },
  {
    title: "Technical SEO",
    items: [
      "Ensure mobile-friendliness and responsive design",
      "Optimize page load speed (Core Web Vitals)",
      "Use HTTPS for secure connections",
      "Implement Schema Markup for rich snippets"
    ]
  }
];

const WRITING_PROCESS_STEPS = [
  { 
    step: "01", 
    label: "Research", 
    desc: "Intent Mapping",
    details: "Identify what the user is actually looking for. Map keywords to specific search intents: Informational, Navigational, Commercial, or Transactional."
  },
  { 
    step: "02", 
    label: "Analyze", 
    desc: "Gap Analysis",
    details: "Look at the top-ranking pages. What are they missing? Find the 'content gap' where you can provide more value, better data, or clearer explanations."
  },
  { 
    step: "03", 
    label: "Outline", 
    desc: "H-Tag Logic",
    details: "Structure your content logically using H2, H3, and H4 tags. This helps both users and search engines understand the hierarchy of your information."
  },
  { 
    step: "04", 
    label: "Write", 
    desc: "E-E-A-T Focus",
    details: "Experience, Expertise, Authoritativeness, and Trustworthiness. Use active voice, cite sources, and write from a position of knowledge."
  },
  { 
    step: "05", 
    label: "Optimize", 
    desc: "Final Polish",
    details: "Check keyword density (don't overdo it), ensure meta tags are the right width, and verify that all links are working and relevant."
  }
];

const REVIEWS = [
  { name: "Sarah J.", role: "Digital Marketer", text: "This tool cut my content creation time by 70%. The SEO insights are spot on!", stars: 5 },
  { name: "Michael R.", role: "SEO Specialist", text: "Finally, an AI writer that understands H-tag structure and keyword intent.", stars: 5 },
  { name: "Elena P.", role: "Blogger", text: "The source tracking makes my articles so much more credible. Love the clean UI!", stars: 5 },
  { name: "James W.", role: "Content Director", text: "The meta title variants are a lifesaver. No more pixel-width guessing games.", stars: 5 },
  { name: "Sophia L.", role: "E-commerce Owner", text: "My product descriptions are finally ranking. The active voice really sells.", stars: 5 },
  { name: "David K.", role: "Freelance Writer", text: "I can handle 3x more clients now. The quality is consistently high and professional.", stars: 5 },
  { name: "Olivia M.", role: "Marketing Agency", text: "We use this for all our client's blog outlines. It's the most robust tool we've found.", stars: 5 },
  { name: "Ethan H.", role: "Tech Blogger", text: "The technical SEO accuracy is impressive. It handles complex topics with ease.", stars: 5 },
  { name: "Isabella C.", role: "SEO Consultant", text: "The FAQ generation is brilliant. It hits all the right PAA (People Also Ask) points.", stars: 5 },
  { name: "Noah B.", role: "Startup Founder", text: "Perfect for building our knowledge base quickly without sacrificing quality.", stars: 5 },
  { name: "Mia S.", role: "Journalist", text: "A great research companion. The grounding sources are extremely helpful for fact-checking.", stars: 5 },
  { name: "Lucas G.", role: "Web Developer", text: "Clean Markdown output that I can drop straight into our CMS. Saves so much time.", stars: 5 },
];

const STORIES = [
  {
    title: "From Hours to Minutes",
    author: "David, Freelance Writer",
    text: "I used to spend 4 hours researching and outlining. Now, I get a perfect SEO structure in 30 seconds. It's changed my business entirely."
  },
  {
    title: "Ranking Made Easy",
    author: "Lisa, Small Business Owner",
    text: "I didn't know anything about SEO. This tool guided me through keywords and headings. My site is finally on page 1 for my local keywords!"
  },
  {
    title: "Agency Scale-up",
    author: "Mark, Agency Owner",
    text: "We scaled our content production from 10 to 50 articles a month without hiring more writers. The ROI has been incredible."
  },
  {
    title: "Global Reach",
    author: "Anna, Travel Blogger",
    text: "My blog traffic doubled in three months. The AI identifies search trends I would have missed. It's my secret weapon for growth."
  },
  {
    title: "Niche Authority",
    author: "Robert, Tech Reviewer",
    text: "I established authority in a very competitive tech niche. The depth of the AI-generated overviews is what sets my site apart."
  },
  {
    title: "Conversion Boost",
    author: "Emily, SaaS Marketer",
    text: "Our landing page copy is now much more focused on user problems. We've seen a 25% increase in sign-ups since using this tool."
  },
  {
    title: "Content Strategy Win",
    author: "Chris, SEO Manager",
    text: "The keyword clustering feature helped us dominate a new category in record time. It's the most intelligent writer I've used."
  },
  {
    title: "Time for Creativity",
    author: "Rachel, Creative Lead",
    text: "By automating the boring research part, my team can focus on adding unique brand personality to our articles. It's a perfect balance."
  },
  {
    title: "Data-Driven Success",
    author: "Kevin, Data Analyst",
    text: "I love how it cites sources. It makes our technical whitepapers much more credible and easier to verify for our expert readers."
  },
  {
    title: "Local SEO Dominance",
    author: "Tom, Local Business",
    text: "We're now the top result for 'plumber near me' in three different cities. The local intent optimization is simply unmatched."
  }
];

const AI_MODELS = [
  "OpenAI GPT-5.4",
  "GPT-5.4 Pro",
  "Claude 4 Opus 4.6",
  "Sonnet 4.6",
  "Gemini 3 Pro & Flash",
  "DeepSeek-R1",
  "xAI Grok 4.1"
];

export default function App() {
  const [topic, setTopic] = useState("");
  const [keywords, setKeywords] = useState("");
  const [length, setLength] = useState("800-1500 words");
  const [selectedModel, setSelectedModel] = useState("Gemini 3 Pro & Flash");
  const [h2Count, setH2Count] = useState(3);
  const [h3Count, setH3Count] = useState(4);
  const [h4Count, setH4Count] = useState(2);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showLengthDropdown, setShowLengthDropdown] = useState(false);
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [cheatSheetTab, setCheatSheetTab] = useState<"basics" | "process">("basics");
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const generateContent = async () => {
    if (!topic) return;
    
    setIsGenerating(true);
    setCurrentStep(0);
    setResult(null);

    try {
      // Simulate steps for better UX
      const stepInterval = setInterval(() => {
        setCurrentStep(prev => (prev < 4 ? prev + 1 : prev));
      }, 3000);

      const data = await generateAIContent('topic', topic, {
        length,
        h2Count,
        h3Count,
        h4Count,
        keywords,
        model: selectedModel
      });

      clearInterval(stepInterval);
      setResult(data);
    } catch (error) {
      console.error("Generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const exportAsMarkdown = () => {
    if (!result) return;
    const content = `
# ${result.title}

> ${result.summary}

## Meta Titles
${result.metaTitles.map(m => `- ${m.text} (${m.pxWidth}px)`).join('\n')}

## Meta Descriptions
${result.metaDescriptions.map(m => `- ${m.text} (${m.pxWidth}px)`).join('\n')}

## Key Facts
${result.keyFacts.map(f => `- ${f}`).join('\n')}

${result.article}

## FAQ
${result.faqs.map(f => `### ${f.question}\n${f.answer}`).join('\n\n')}

## Keyword Suggestions
${result.keywordSuggestions.join(', ')}

## Sources
${result.sources.map(s => `- [${s.title}](${s.url})`).join('\n')}

---
${result.conclusion}
    `;
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${topic.toLowerCase().replace(/\s+/g, '-')}-seo-article.md`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-brand-light text-brand-deep font-sans selection:bg-brand-deep selection:text-white relative">
      {/* Light Flares */}
      <div className="light-flare top-[-10%] left-[-10%]" />
      <div className="light-flare bottom-[-10%] right-[-10%]" />
      <div className="light-flare top-[40%] right-[20%] opacity-50" />

      {/* Header */}
      <header className={cn(
        "px-4 sm:px-6 sticky top-0 z-50 transition-all duration-500",
        scrolled 
          ? "bg-white/40 backdrop-blur-2xl border-b border-brand-deep/5 py-3 shadow-[0_8px_32px_0_rgba(31,47,152,0.05)]" 
          : "bg-transparent border-b border-transparent py-6 sm:py-8"
      )}>
        {authError && (
          <div className="absolute top-full left-0 right-0 bg-red-500 text-white text-[10px] font-bold uppercase tracking-widest py-2 text-center">
            {authError}
          </div>
        )}
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-deep flex items-center justify-center text-white rounded-2xl shadow-lg">
              <Cpu size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight leading-none">AI Overview Writer</h1>
              <p className="text-[10px] uppercase tracking-widest opacity-40 font-medium">Content Synthesis v2.0</p>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <nav className="flex gap-6 text-sm font-medium opacity-60">
              <a href="#tool" className="hover:opacity-100 transition-opacity">The Tool</a>
              <a href="#how-it-helps" className="hover:opacity-100 transition-opacity">How it Helps</a>
              <a href="#reviews" className="hover:opacity-100 transition-opacity">Reviews</a>
            </nav>
            
            {user ? (
              <div className="flex items-center gap-3">
                {user.photoURL && (
                  <img src={user.photoURL} alt={user.displayName || ""} className="w-8 h-8 rounded-full border border-brand-deep/10" />
                )}
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold leading-none">{user.displayName || "User"}</span>
                  <button onClick={() => {}} className="text-[9px] font-bold opacity-40 hover:opacity-100 transition-opacity text-left">Sign Out</button>
                </div>
              </div>
            ) : (
              <button 
                onClick={() => {}}
                className="px-6 py-2 rounded-full bg-brand-deep text-white text-xs font-bold hover:shadow-lg hover:shadow-brand-deep/20 transition-all flex items-center gap-2"
              >
                <Globe size={14} />
                Sign In with Gmail
              </button>
            )}

            <button 
              onClick={() => setShowCheatSheet(true)}
              className="px-4 py-2 rounded-full border border-brand-deep/10 text-xs font-semibold hover:bg-brand-deep hover:text-white transition-all soft-dance"
            >
              SEO Cheat Sheet
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 relative z-10">
        {/* Introduction Section */}
        {!result && !isGenerating && (
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-16 sm:mb-24 text-center max-w-3xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-deep/5 text-brand-deep text-xs font-bold mb-6 sm:mb-8">
              <Sparkles size={14} />
              The Future of SEO Content Generation
            </div>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-6 sm:mb-8 leading-[1.1]">
              Craft Perfect SEO Articles <span className="text-brand-deep/40">in Seconds.</span>
            </h2>
            <p className="text-base sm:text-lg text-brand-deep/60 leading-relaxed mb-8 sm:mb-10">
              AI Overview Writer is a professional-grade synthesis engine designed for marketers and content creators. 
              It combines real-time Google search data with advanced SEO frameworks to generate articles that rank, engage, and convert.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 text-left">
              <div className="glass-card p-5 sm:p-6">
                <div className="w-10 h-10 bg-brand-deep/5 rounded-xl flex items-center justify-center text-brand-deep mb-4">
                  <TrendingUp size={20} />
                </div>
                <h3 className="font-bold mb-2">SEO Perspective</h3>
                <p className="text-sm text-brand-deep/60">Automated H-tag structure, keyword clustering, and user intent matching for maximum visibility.</p>
              </div>
              <div className="glass-card p-5 sm:p-6">
                <div className="w-10 h-10 bg-brand-deep/5 rounded-xl flex items-center justify-center text-brand-deep mb-4">
                  <Users size={20} />
                </div>
                <h3 className="font-bold mb-2">For Professionals</h3>
                <p className="text-sm text-brand-deep/60">Streamline your workflow. From research to final draft, save hours of manual labor every single day.</p>
              </div>
              <div className="glass-card p-5 sm:p-6">
                <div className="w-10 h-10 bg-brand-deep/5 rounded-xl flex items-center justify-center text-brand-deep mb-4">
                  <ShieldCheck size={20} />
                </div>
                <h3 className="font-bold mb-2">Trust Signals</h3>
                <p className="text-sm text-brand-deep/60">Every article includes verifiable source links and references to ensure high credibility and E-E-A-T.</p>
              </div>
            </div>
          </motion.section>
        )}

        <div id="tool" className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Input Panel */}
          <div className="lg:col-span-5 space-y-6 sm:space-y-8">
            <div className="glass-card p-5 sm:p-8">
              <h3 className="text-sm font-bold uppercase tracking-widest mb-6 sm:mb-8 flex items-center gap-2">
                <Target size={16} className="text-brand-deep" /> Synthesis Parameters
              </h3>
              
              <div className="space-y-5 sm:space-y-6">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 opacity-40">Primary Topic</label>
                  <input 
                    type="text" 
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Benefits of Sustainable Architecture"
                    className="w-full bg-brand-deep/5 border-none rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-deep/20 transition-all outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 opacity-40">Target Keywords</label>
                  <textarea 
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    placeholder="Enter keywords separated by commas..."
                    className="w-full bg-brand-deep/5 border-none rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-deep/20 transition-all outline-none h-24 resize-none"
                  />
                </div>

                <div className="relative">
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 opacity-40">AI Model</label>
                  <button 
                    onClick={() => setShowModelDropdown(!showModelDropdown)}
                    className="w-full bg-brand-deep/5 border-none rounded-2xl px-5 py-4 text-sm flex items-center justify-between hover:bg-brand-deep/[0.08] transition-all outline-none"
                  >
                    <span className={selectedModel ? "text-brand-deep" : "text-brand-deep/40"}>
                      {selectedModel || "Choose your AI model"}
                    </span>
                    <ChevronDown size={16} className={cn("transition-transform", showModelDropdown && "rotate-180")} />
                  </button>
                  
                  <AnimatePresence>
                    {showModelDropdown && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-brand-deep/5 z-[60] overflow-hidden"
                      >
                        <div className="max-h-60 overflow-y-auto custom-scrollbar p-2">
                          {AI_MODELS.map((m) => (
                            <button
                              key={m}
                              onClick={() => {
                                setSelectedModel(m);
                                setShowModelDropdown(false);
                              }}
                              className={cn(
                                "w-full text-left px-4 py-3 rounded-xl text-sm transition-all",
                                selectedModel === m ? "bg-brand-deep text-white" : "hover:bg-brand-deep/5"
                              )}
                            >
                              {m}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 opacity-40">Target Length</label>
                    <button 
                      onClick={() => setShowLengthDropdown(!showLengthDropdown)}
                      className="w-full bg-brand-deep/5 border-none rounded-2xl px-5 py-4 text-sm flex items-center justify-between hover:bg-brand-deep/[0.08] transition-all outline-none"
                    >
                      <span>{WORD_COUNT_OPTIONS.find(opt => opt.value === length)?.label} Words</span>
                      <ChevronDown size={16} className={cn("transition-transform duration-300", showLengthDropdown ? "rotate-180" : "")} />
                    </button>
                    
                    <AnimatePresence>
                      {showLengthDropdown && (
                        <>
                          <div 
                            className="fixed inset-0 z-40" 
                            onClick={() => setShowLengthDropdown(false)}
                          />
                          <motion.div 
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-brand-deep/5 overflow-y-scroll custom-scrollbar z-50 p-2 max-h-52"
                          >
                            {WORD_COUNT_OPTIONS.map(opt => (
                              <button
                                key={opt.label}
                                onClick={() => {
                                  setLength(opt.value);
                                  setShowLengthDropdown(false);
                                }}
                                className={cn(
                                  "w-full text-left px-4 py-3 rounded-xl text-sm transition-all flex items-center justify-between group",
                                  length === opt.value ? "bg-brand-deep text-white" : "hover:bg-brand-deep/5"
                                )}
                              >
                                <span>{opt.label} Words</span>
                                {length === opt.value && <Check size={14} />}
                              </button>
                            ))}
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="flex items-end">
                    <button 
                      onClick={generateContent}
                      disabled={isGenerating || !topic}
                      className="w-full bg-brand-deep text-white rounded-2xl py-4 text-sm font-bold flex items-center justify-center gap-2 hover:shadow-2xl hover:shadow-brand-deep/20 transition-all disabled:opacity-50 soft-dance"
                    >
                      {isGenerating ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                      Generate
                    </button>
                  </div>
                </div>

                <div className="pt-6 border-t border-brand-deep/5">
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-4 opacity-40">Heading Structure</label>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold opacity-60">H2 Count</span>
                        <span className="text-[8px] opacity-30 font-bold">MAX 8</span>
                      </div>
                      <input 
                        type="number" 
                        min="1"
                        max="8"
                        value={h2Count} 
                        onChange={(e) => setH2Count(Math.min(8, Math.max(1, Number(e.target.value))))} 
                        className="w-full bg-brand-deep/5 border-none rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-deep/10 transition-all" 
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold opacity-60">H3 Count</span>
                        <span className="text-[8px] opacity-30 font-bold">MAX 4</span>
                      </div>
                      <input 
                        type="number" 
                        min="0"
                        max="4"
                        value={h3Count} 
                        onChange={(e) => setH3Count(Math.min(4, Math.max(0, Number(e.target.value))))} 
                        className="w-full bg-brand-deep/5 border-none rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-deep/10 transition-all" 
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold opacity-60">H4 Count</span>
                        <span className="text-[8px] opacity-30 font-bold">MAX 3</span>
                      </div>
                      <input 
                        type="number" 
                        min="0"
                        max="3"
                        value={h4Count} 
                        onChange={(e) => setH4Count(Math.min(3, Math.max(0, Number(e.target.value))))} 
                        className="w-full bg-brand-deep/5 border-none rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-deep/10 transition-all" 
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Trust Signals */}
            <div className="glass-card p-5 sm:p-8 flex items-center justify-between">
              <div className="text-center">
                <div className="text-xl sm:text-2xl font-bold">10k+</div>
                <div className="text-[10px] uppercase tracking-widest opacity-40">Marketers</div>
              </div>
              <div className="w-px h-8 bg-brand-deep/10" />
              <div className="text-center">
                <div className="text-xl sm:text-2xl font-bold">99%</div>
                <div className="text-[10px] uppercase tracking-widest opacity-40">Accuracy</div>
              </div>
              <div className="w-px h-8 bg-brand-deep/10" />
              <div className="text-center">
                <div className="text-xl sm:text-2xl font-bold">24/7</div>
                <div className="text-[10px] uppercase tracking-widest opacity-40">AI Support</div>
              </div>
            </div>
          </div>

          {/* Output Panel */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {!result && !isGenerating ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center p-8 sm:p-12 text-center glass-card"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-brand-deep/5 rounded-3xl flex items-center justify-center mb-6 sm:mb-8 text-brand-deep/20">
                    <Zap size={32} className="sm:w-10 sm:h-10" />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold mb-4">Ready for Synthesis</h2>
                  <p className="text-sm text-brand-deep/40 max-w-xs mx-auto leading-relaxed">
                    Configure your parameters and click generate to initiate the SEO content synthesis sequence.
                  </p>
                </motion.div>
              ) : isGenerating ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full p-6 sm:p-12 flex flex-col glass-card"
                >
                  <div className="flex items-center justify-between mb-8 sm:mb-12">
                    <h2 className="text-lg sm:text-xl font-bold">Processing Sequence</h2>
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest opacity-40">
                      <Loader2 className="animate-spin" size={12} /> Live Status
                    </div>
                  </div>

                  <div className="space-y-6 max-w-md">
                    {PROGRESS_STEPS.map((step, i) => {
                      const isActive = i === currentStep;
                      const isCompleted = i < currentStep;
                      const Icon = step.icon;

                      return (
                        <div 
                          key={step.id}
                          className={cn(
                            "flex items-center gap-6 p-5 rounded-3xl border transition-all duration-500",
                            isActive ? "border-brand-deep/10 bg-brand-deep/5 translate-x-4" : "border-transparent opacity-20"
                          )}
                        >
                          <div className={cn("w-12 h-12 flex items-center justify-center rounded-2xl border border-brand-deep/10", isActive && "bg-brand-deep text-white")}>
                            <Icon size={20} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-bold uppercase tracking-widest">
                                {step.label}
                              </span>
                              {isCompleted && <Check size={14} className="text-brand-deep" />}
                            </div>
                            <div className="h-1.5 bg-brand-deep/5 rounded-full overflow-hidden">
                              {isActive && (
                                <motion.div 
                                  initial={{ x: '-100%' }}
                                  animate={{ x: '100%' }}
                                  transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                                  className="h-full w-1/2 bg-brand-deep"
                                />
                              )}
                              {isCompleted && <div className="h-full w-full bg-brand-deep" />}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-card p-5 sm:p-12"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 sm:mb-12 pb-6 sm:pb-8 border-b border-brand-deep/5 gap-6">
                    <div>
                      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">Output Report</h2>
                      <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Generated: {new Date().toLocaleTimeString()}</p>
                    </div>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => copyToClipboard(result.article)}
                        className="p-3 rounded-2xl border border-brand-deep/10 hover:bg-brand-deep/5 transition-all soft-dance flex-1 sm:flex-none flex justify-center"
                        title="Copy Markdown"
                      >
                        {copied ? <Check size={18} className="text-brand-deep" /> : <Copy size={18} />}
                      </button>
                      <button 
                        onClick={exportAsMarkdown}
                        className="bg-brand-deep text-white px-6 py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 hover:shadow-xl hover:shadow-brand-deep/20 transition-all soft-dance flex-[2] sm:flex-none"
                      >
                        <Download size={16} /> Export MD
                      </button>
                    </div>
                  </div>

                  <div className="space-y-8 sm:space-y-12">
                    {/* Overview Snippet */}
                    <div className="p-6 sm:p-8 bg-brand-deep/5 rounded-[2rem] relative overflow-hidden">
                      <div className="absolute top-0 right-0 bg-brand-deep text-white px-4 py-1.5 text-[9px] font-bold uppercase tracking-widest rounded-bl-2xl">
                        AI Overview
                      </div>
                      <p className="text-lg sm:text-xl font-medium italic leading-relaxed text-brand-deep/80">
                        "{result.summary}"
                      </p>
                    </div>

                    {/* Meta Tags Variants */}
                    <div className="pt-12 border-t border-brand-deep/5">
                      <h3 className="text-sm font-bold uppercase tracking-widest mb-6 flex items-center gap-2">
                        <Target size={16} /> Optimized Meta Variants
                      </h3>
                      <div className="space-y-6">
                        <div>
                          <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-3">Title Variants (Max 580px)</h4>
                          <div className="grid grid-cols-1 gap-3">
                            {result.metaTitles.map((meta, i) => (
                              <div key={i} className="p-4 bg-brand-deep/5 rounded-2xl flex items-center justify-between group">
                                <span className="text-sm font-medium">{meta.text}</span>
                                <span className={cn("text-[10px] font-bold px-2 py-1 rounded-lg", meta.pxWidth > 580 ? "bg-red-500/10 text-red-500" : "bg-green-500/10 text-green-500")}>
                                  {meta.pxWidth}px
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-3">Description Variants (Max 920px)</h4>
                          <div className="grid grid-cols-1 gap-3">
                            {result.metaDescriptions.map((meta, i) => (
                              <div key={i} className="p-4 bg-brand-deep/5 rounded-2xl flex items-center justify-between group">
                                <span className="text-sm text-brand-deep/70">{meta.text}</span>
                                <span className={cn("text-[10px] font-bold px-2 py-1 rounded-lg", meta.pxWidth > 920 ? "bg-red-500/10 text-red-500" : "bg-green-500/10 text-green-500")}>
                                  {meta.pxWidth}px
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Main Content */}
                    <div className="max-w-none">
                      <h1 className="text-4xl font-extrabold tracking-tight mb-8 leading-tight text-brand-deep">{result.title}</h1>
                      <div className="markdown-body">
                        <Markdown remarkPlugins={[remarkGfm]}>{result.article}</Markdown>
                      </div>
                    </div>

                    {/* FAQs Section */}
                    <div className="pt-12 border-t border-brand-deep/5">
                      <h3 className="text-sm font-bold uppercase tracking-widest mb-6 flex items-center gap-2">
                        <Hash size={16} /> Frequently Asked Questions
                      </h3>
                      <div className="space-y-4">
                        {result.faqs.map((faq, i) => (
                          <div key={i} className="p-6 bg-brand-deep/5 rounded-2xl">
                            <h4 className="font-bold mb-2 text-brand-deep">Q: {faq.question}</h4>
                            <p className="text-sm text-brand-deep/70 leading-relaxed">A: {faq.answer}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Sources */}
                    <div className="pt-12 border-t border-brand-deep/5">
                      <h3 className="text-sm font-bold uppercase tracking-widest mb-6 flex items-center gap-2">
                        <Globe size={16} /> Trustworthy Sources
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {result.sources.map((source, i) => (
                          <a 
                            key={i} 
                            href={source.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-5 rounded-2xl border border-brand-deep/5 hover:bg-brand-deep/5 transition-all group"
                          >
                            <div className="flex flex-col">
                              <span className="text-xs font-bold truncate max-w-[180px]">{source.title}</span>
                              <span className="text-[9px] opacity-40 truncate max-w-[180px]">{source.url}</span>
                            </div>
                            <ExternalLink size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Storytelling Section */}
        {!result && !isGenerating && (
          <section id="how-it-helps" className="mt-32 overflow-hidden">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">Success Stories</h2>
              <p className="text-brand-deep/60">How AI Overview Writer is changing the game for content creators.</p>
            </div>
            
            <div className="marquee-container">
              <div className="marquee-content-left">
                {[...STORIES, ...STORIES].map((story, i) => (
                  <div key={i} className="w-[400px] mx-4 glass-card p-10 relative overflow-hidden group shrink-0 hover:-translate-y-4 transition-all duration-500 cursor-default">
                    <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-brand-deep/5 rounded-full group-hover:scale-150 transition-transform duration-700" />
                    <Quote className="text-brand-deep/10 mb-6" size={40} />
                    <h3 className="text-xl font-bold mb-4 whitespace-normal">{story.title}</h3>
                    <p className="text-brand-deep/60 leading-relaxed mb-8 italic whitespace-normal">"{story.text}"</p>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-brand-deep rounded-full flex items-center justify-center text-white font-bold">
                        {story.author[0]}
                      </div>
                      <div>
                        <div className="text-sm font-bold">{story.author}</div>
                        <div className="text-[10px] uppercase tracking-widest opacity-40">Verified User</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Reviews Section */}
        {!result && !isGenerating && (
          <section id="reviews" className="mt-32 mb-20 overflow-hidden">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">User Reviews</h2>
              <div className="flex items-center justify-center gap-1 text-brand-deep">
                {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
                <span className="ml-2 font-bold">4.9/5 Average Rating</span>
              </div>
            </div>

            <div className="marquee-container">
              <div className="marquee-content-right">
                {[...REVIEWS, ...REVIEWS].map((review, i) => (
                  <div key={i} className="w-[350px] mx-4 glass-card p-8 shrink-0 hover:-translate-y-4 transition-all duration-500 cursor-default">
                    <div className="flex gap-1 text-brand-deep mb-4">
                      {[...Array(review.stars)].map((_, i) => <Star key={i} size={12} fill="currentColor" />)}
                    </div>
                    <p className="text-sm text-brand-deep/70 mb-6 leading-relaxed whitespace-normal">"{review.text}"</p>
                    <div className="flex items-center gap-3">
                      <div className="text-xs font-bold">{review.name}</div>
                      <div className="w-1 h-1 bg-brand-deep/20 rounded-full" />
                      <div className="text-[10px] opacity-40">{review.role}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Cheat Sheet Modal */}
      <AnimatePresence>
        {showCheatSheet && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-brand-deep/20 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-5xl rounded-3xl sm:rounded-[2.5rem] shadow-2xl overflow-hidden relative flex flex-col max-h-[90vh]"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 sm:p-8 border-b border-brand-deep/5 gap-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
                  <h2 className="text-xl sm:text-2xl font-bold">SEO Guide 2026</h2>
                  <div className="flex bg-brand-deep/5 p-1 rounded-xl w-fit">
                    <button 
                      onClick={() => setCheatSheetTab("basics")}
                      className={cn(
                        "px-4 sm:px-6 py-2 rounded-lg text-xs font-bold transition-all",
                        cheatSheetTab === "basics" ? "bg-white shadow-sm text-brand-deep" : "text-brand-deep/40 hover:text-brand-deep/60"
                      )}
                    >
                      Cheat Sheet
                    </button>
                    <button 
                      onClick={() => setCheatSheetTab("process")}
                      className={cn(
                        "px-4 sm:px-6 py-2 rounded-lg text-xs font-bold transition-all",
                        cheatSheetTab === "process" ? "bg-white shadow-sm text-brand-deep" : "text-brand-deep/40 hover:text-brand-deep/60"
                      )}
                    >
                      Writing Process
                    </button>
                  </div>
                </div>
                <button 
                  onClick={() => setShowCheatSheet(false)}
                  className="absolute top-4 right-4 sm:relative sm:top-0 sm:right-0 p-3 rounded-2xl hover:bg-brand-deep/5 transition-all"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 sm:p-12 custom-scrollbar">
                {cheatSheetTab === "basics" ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12">
                    {SEO_CHEAT_SHEET.map((section, idx) => (
                      <motion.div 
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                      >
                        <h3 className="text-sm font-bold uppercase tracking-widest mb-4 sm:mb-6 flex items-center gap-3">
                          <span className="w-8 h-8 rounded-xl bg-brand-deep text-white flex items-center justify-center text-xs">{idx + 1}</span>
                          {section.title}
                        </h3>
                        <ul className="space-y-3 sm:space-y-4">
                          {section.items.map((item, i) => (
                            <li key={i} className="flex items-start gap-3 text-sm text-brand-deep/60 leading-relaxed">
                              <Check size={16} className="mt-0.5 text-brand-deep flex-shrink-0" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-8 sm:space-y-12">
                    <div className="grid grid-cols-1 gap-4 sm:gap-6">
                      {WRITING_PROCESS_STEPS.map((s, i) => (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="flex flex-col sm:flex-row items-start gap-4 sm:gap-8 p-6 sm:p-8 rounded-3xl bg-brand-deep/5 hover:bg-brand-deep/[0.08] transition-all group"
                        >
                          <div className="flex sm:flex-col items-center gap-4 sm:gap-0">
                            <div className="text-2xl sm:text-3xl font-black text-brand-deep/10 group-hover:text-brand-deep/20 transition-colors">{s.step}</div>
                            <div className="hidden sm:block w-px h-full bg-brand-deep/10 my-2" />
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-3 mb-2">
                              <h4 className="text-lg sm:text-xl font-bold">{s.label}</h4>
                              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest px-2 py-1 bg-brand-deep text-white rounded-lg">{s.desc}</span>
                            </div>
                            <p className="text-sm text-brand-deep/60 leading-relaxed max-w-2xl">
                              {s.details}
                            </p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 sm:p-8 bg-brand-deep text-white/60 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-center">
                Mastering SEO in 2026 • AI Overview Writer Pro
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAQ Section */}
      <section className="py-12 sm:py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">Frequently Asked Questions</h2>
            <p className="text-sm sm:text-base text-brand-deep/60 max-w-2xl mx-auto">Everything you need to know about the AI Overview Writer and how it can transform your content workflow.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {FAQS_DATA.map((faq, idx) => (
              <motion.div 
                key={idx}
                whileHover={{ y: -8, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="glass-card p-6 sm:p-8 hover:shadow-2xl hover:shadow-brand-deep/10 transition-shadow cursor-default"
              >
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-xl bg-brand-deep/5 text-brand-deep flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {idx + 1}
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold mb-3">{faq.question}</h3>
                    <p className="text-sm text-brand-deep/60 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 sm:py-12 border-t border-brand-deep/5 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-3 opacity-40">
            <Cpu size={16} />
            <span className="text-xs font-bold tracking-widest uppercase">AI Overview Writer © 2026</span>
          </div>
          <div className="flex gap-6 sm:gap-8 text-[10px] font-bold uppercase tracking-widest opacity-40">
            <a href="#" className="hover:opacity-100 transition-opacity">Privacy</a>
            <a href="#" className="hover:opacity-100 transition-opacity">Terms</a>
            <a href="#" className="hover:opacity-100 transition-opacity">API</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
