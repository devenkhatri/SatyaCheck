import React from 'react';
import { FactCheckResult } from '../types';
import { CheckCircle, AlertTriangle, XCircle, HelpCircle, ExternalLink, ShieldCheck, Link as LinkIcon } from 'lucide-react';

interface ResultsViewProps {
  result: FactCheckResult;
  onReset: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({ result, onReset }) => {
  const getVerdictConfig = (verdict: string) => {
    switch (verdict.toLowerCase()) {
      case 'true':
        return { 
            color: 'text-green-600 dark:text-green-400', 
            bg: 'bg-green-50 dark:bg-green-900/20', 
            border: 'border-green-200 dark:border-green-800', 
            icon: CheckCircle, 
            label: 'True' 
        };
      case 'false':
        return { 
            color: 'text-red-600 dark:text-red-400', 
            bg: 'bg-red-50 dark:bg-red-900/20', 
            border: 'border-red-200 dark:border-red-800', 
            icon: XCircle, 
            label: 'False' 
        };
      case 'misleading':
        return { 
            color: 'text-orange-600 dark:text-orange-400', 
            bg: 'bg-orange-50 dark:bg-orange-900/20', 
            border: 'border-orange-200 dark:border-orange-800', 
            icon: AlertTriangle, 
            label: 'Misleading' 
        };
      case 'mixed':
        return { 
            color: 'text-yellow-600 dark:text-yellow-400', 
            bg: 'bg-yellow-50 dark:bg-yellow-900/20', 
            border: 'border-yellow-200 dark:border-yellow-800', 
            icon: HelpCircle, 
            label: 'Mixed' 
        };
      default:
        return { 
            color: 'text-slate-600 dark:text-slate-400', 
            bg: 'bg-slate-50 dark:bg-slate-800/50', 
            border: 'border-slate-200 dark:border-slate-700', 
            icon: HelpCircle, 
            label: 'Unverified' 
        };
    }
  };

  const config = getVerdictConfig(result.verdict);
  const VerdictIcon = config.icon;

  // Simple markdown renderer for basic bolding/headers
  const renderAnalysis = (text: string) => {
    return text.split('\n').map((line, idx) => {
      if (line.startsWith('## ')) {
        return <h3 key={idx} className="text-xl font-bold text-slate-800 dark:text-slate-200 mt-6 mb-3 gujarati-text">{line.replace('## ', '')}</h3>;
      }
      if (line.startsWith('# ')) {
        return <h2 key={idx} className="text-2xl font-bold text-slate-900 dark:text-white mt-8 mb-4 gujarati-text">{line.replace('# ', '')}</h2>;
      }
      if (line.trim() === '') {
        return <div key={idx} className="h-2" />;
      }
      // Bold text
      const parts = line.split(/(\*\*.*?\*\*)/);
      return (
        <p key={idx} className="text-slate-700 dark:text-slate-300 leading-relaxed mb-2 gujarati-text">
          {parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={i} className="font-semibold text-slate-900 dark:text-white">{part.slice(2, -2)}</strong>;
            }
            return part;
          })}
        </p>
      );
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header Card */}
      <div className={`rounded-2xl shadow-lg border ${config.border} bg-white dark:bg-slate-900 overflow-hidden transition-colors duration-300`}>
        <div className={`${config.bg} p-6 border-b ${config.border} flex flex-col md:flex-row items-center justify-between gap-6 transition-colors duration-300`}>
            
            <div className="flex items-center gap-4">
                <div className={`p-3 rounded-full ${config.bg} border ${config.border} transition-colors duration-300`}>
                    <VerdictIcon className={`w-10 h-10 ${config.color}`} />
                </div>
                <div>
                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Verdict</p>
                    <h1 className={`text-3xl font-bold ${config.color}`}>{config.label}</h1>
                </div>
            </div>

            <div className="flex flex-col items-center justify-center bg-white/50 dark:bg-slate-950/50 rounded-xl p-4 border border-slate-100 dark:border-slate-800 min-w-[160px]">
                <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Confidence Score</div>
                <div className="relative flex items-center justify-center">
                    <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 80 80">
                        <circle
                            cx="40"
                            cy="40"
                            r="36"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            className="text-slate-100 dark:text-slate-800"
                        />
                        <circle
                            cx="40"
                            cy="40"
                            r="36"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            strokeDasharray={226}
                            strokeDashoffset={226 - (226 * result.score) / 100}
                            className={`${config.color} transition-all duration-1000 ease-out`}
                        />
                    </svg>
                    <span className={`absolute text-xl font-bold ${config.color}`}>{result.score}%</span>
                </div>
            </div>
        </div>

        {/* Analysis Body */}
        <div className="p-8 bg-white dark:bg-slate-900 transition-colors duration-300">
            <div className="prose prose-slate dark:prose-invert max-w-none">
                {renderAnalysis(result.rawText)}
            </div>
        </div>
      </div>

      {/* Citations Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors duration-300">
        <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 transition-colors duration-300">
            <ShieldCheck className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Verified Sources & Citations</h3>
        </div>
        <div className="p-6">
            {result.sources.length > 0 ? (
                <ul className="grid gap-3 md:grid-cols-2">
                    {result.sources.map((source, idx) => (
                        <li key={idx}>
                            <a 
                                href={source.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 dark:border-slate-800 hover:border-blue-200 dark:hover:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all group"
                            >
                                <div className="mt-1 p-1.5 bg-blue-100 dark:bg-blue-900 rounded-md group-hover:bg-blue-200 dark:group-hover:bg-blue-800 transition-colors">
                                    <LinkIcon className="w-4 h-4 text-blue-600 dark:text-blue-300" />
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <p className="font-medium text-slate-900 dark:text-slate-200 truncate" title={source.title}>{source.title || "No Title Available"}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{source.url}</p>
                                </div>
                                <ExternalLink className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-blue-500 dark:group-hover:text-blue-400" />
                            </a>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                    <p>No specific web citations returned from the search grounding.</p>
                </div>
            )}
        </div>
      </div>

      <div className="flex justify-center pt-6 pb-12">
        <button
            onClick={onReset}
            className="px-6 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium rounded-full transition-colors"
        >
            Check Another Article
        </button>
      </div>
    </div>
  );
};