import React from 'react';
import { Newspaper, Search, Sparkles } from 'lucide-react';

interface ArticleInputProps {
  text: string;
  setText: (text: string) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

export const ArticleInput: React.FC<ArticleInputProps> = ({ text, setText, onAnalyze, isAnalyzing }) => {

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onAnalyze();
    }
  };

  const handlePasteSample = () => {
    // A sample fake news snippet in Gujarati for testing
    const sample = `અમદાવાદમાં આગામી 24 કલાકમાં ભારે વાવાઝોડાની આગાહી. હવામાન વિભાગે રેડ એલર્ટ જાહેર કર્યું છે અને તમામ શાળાઓ બંધ રાખવાનો આદેશ આપ્યો છે. (This is a sample for testing)`;
    setText(sample);
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden border border-slate-100 dark:border-slate-800 transition-colors duration-300">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Newspaper className="w-6 h-6" />
          News Article Input
        </h2>
        <p className="text-blue-100 mt-2">
          Paste the Gujarati news text below. Gemini will cross-reference it with Google Search to verify facts.
        </p>
      </div>
      
      <form onSubmit={handleSubmit} className="p-6">
        <div className="mb-4">
          <label htmlFor="article" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Article Text (Gujarati/English)
          </label>
          <textarea
            id="article"
            className="w-full h-48 p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none gujarati-text text-lg leading-relaxed text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            placeholder="સમાચાર લેખ અહીં પેસ્ટ કરો... (Paste news article here)"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isAnalyzing}
            required
          />
        </div>

        <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handlePasteSample}
              className="text-sm text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors font-medium"
              disabled={isAnalyzing}
            >
              Paste Sample Text
            </button>

          <button
            type="submit"
            disabled={isAnalyzing || !text.trim()}
            className={`
              flex items-center gap-2 px-8 py-3 rounded-full font-semibold text-white shadow-lg transition-all transform hover:scale-105
              ${isAnalyzing || !text.trim() 
                ? 'bg-slate-400 dark:bg-slate-600 cursor-not-allowed transform-none shadow-none' 
                : 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-500/30'}
            `}
          >
            {isAnalyzing ? (
              <>
                <Sparkles className="w-5 h-5 animate-spin" />
                Fact Checking...
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                Verify Facts
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};