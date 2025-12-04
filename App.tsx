import React, { useState } from 'react';
import { ArticleInput } from './components/ArticleInput';
import { ResultsView } from './components/ResultsView';
import { checkFacts } from './services/gemini';
import { AppState, FactCheckResult } from './types';
import { AlertCircle, ShieldCheck } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [articleText, setArticleText] = useState('');
  const [result, setResult] = useState<FactCheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!articleText.trim()) return;
    
    setAppState(AppState.ANALYZING);
    setError(null);
    
    try {
      const analysisResult = await checkFacts(articleText);
      setResult(analysisResult);
      setAppState(AppState.RESULT);
    } catch (err) {
      console.error(err);
      setError("Failed to verify the article. Please check your API key and internet connection.");
      setAppState(AppState.ERROR);
    }
  };

  const handleReset = () => {
    setResult(null);
    setAppState(AppState.IDLE);
    setError(null);
    // We do NOT clear setArticleText here so the user can edit their previous query if they want.
    // If you want to clear it, uncomment the line below:
    // setArticleText(''); 
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 font-sans selection:bg-blue-100 dark:selection:bg-blue-900">
      {/* Navigation / Header */}
      <nav className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50 transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 p-2 rounded-lg">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-700 dark:from-blue-400 dark:to-indigo-400">
                    SatyaCheck
                </span>
                <span className="ml-2 text-xs font-semibold px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full">BETA</span>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-4 text-sm font-medium text-slate-500 dark:text-slate-400">
              <span>Powered by Gemini 2.5 Flash</span>
              <span>•</span>
              <span>Google Search Grounding</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4 tracking-tight">
                Verify Gujarati News in Seconds
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
                Paste any news article to detect misinformation. Our AI cross-references verified sources from Google Search to give you a truth score.
            </p>
        </div>

        {appState === AppState.ERROR && (
          <div className="max-w-3xl mx-auto mb-8 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 flex items-center gap-3 text-red-700 dark:text-red-400 animate-in fade-in slide-in-from-top-4">
            <AlertCircle className="w-6 h-6 flex-shrink-0" />
            <p>{error}</p>
            <button 
                onClick={() => setAppState(AppState.IDLE)} 
                className="ml-auto text-sm font-semibold hover:underline"
            >
                Try Again
            </button>
          </div>
        )}

        {/* Unified container for Input to prevent unmounting/state loss during transition */}
        {(appState === AppState.IDLE || appState === AppState.ANALYZING) && (
          <div className="animate-in fade-in zoom-in-95 duration-500">
            <ArticleInput 
              text={articleText}
              setText={setArticleText}
              onAnalyze={handleAnalyze} 
              isAnalyzing={appState === AppState.ANALYZING} 
            />
            
            {appState === AppState.ANALYZING && (
              <div className="max-w-3xl mx-auto mt-8 text-center space-y-3 animate-in fade-in slide-in-from-top-2">
                <div className="inline-block animate-pulse text-blue-600 dark:text-blue-400 font-medium">
                    Searching Gujarati news sources...
                </div>
                <p className="text-slate-400 dark:text-slate-500 text-sm">
                    This typically takes 5-10 seconds depending on complexity.
                </p>
              </div>
            )}
          </div>
        )}

        {appState === AppState.RESULT && result && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            <ResultsView result={result} onReset={handleReset} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-auto transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-4 py-8 sm:px-6 md:flex md:items-center md:justify-between">
          <div className="flex justify-center space-x-6 md:order-2">
            <span className="text-slate-400 dark:text-slate-500 text-sm">AI can make mistakes. Please verify important information.</span>
          </div>
          <div className="mt-8 md:mt-0 md:order-1">
            <p className="text-center text-base text-slate-400 dark:text-slate-500">
              &copy; {new Date().getFullYear()} SatyaCheck. Built with React & Gemini.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;