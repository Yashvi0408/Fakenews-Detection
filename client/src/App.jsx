import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion'; // For Animations
import { ShieldAlert, CheckCircle, Loader2, History } from 'lucide-react'; // Icons

export default function App() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  // Fetch history on load
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/history');
      setHistory(res.data);
    } catch (err) {
      console.error("History fetch error", err);
    }
  };

  const handleAnalyze = async () => {
    if (!text) return;
    setLoading(true);
    setResult(null);
    try {
      // Connects to YOUR backend
      const response = await axios.post('http://localhost:3000/api/analyze', { text });
      setResult(response.data);
      fetchHistory(); // Refresh history
    } catch (error) {
      alert("Error connecting to server. Is it running?");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-8">
      
      {/* Title Section */}
      <motion.h1 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-5xl font-bold mb-8 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent"
      >
        TruthSeeker AI
      </motion.h1>

      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Main Input Section */}
        <div className="md:col-span-2">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass p-6 rounded-2xl"
          >
            <textarea
              className="w-full h-40 bg-black/20 text-white p-4 rounded-xl border border-white/10 focus:outline-none focus:border-blue-500 transition"
              placeholder="Paste news article here to verify..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full mt-4 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-lg transition flex justify-center items-center"
            >
              {loading ? <Loader2 className="animate-spin" /> : "Analyze Veracity"}
            </button>
          </motion.div>

          {/* Result Section */}
          {result && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-6 p-6 rounded-2xl border ${result.isFake ? 'bg-red-500/10 border-red-500/50' : 'bg-green-500/10 border-green-500/50'}`}
            >
              <div className="flex items-center gap-4 mb-2">
                {result.isFake ? <ShieldAlert size={40} className="text-red-400"/> : <CheckCircle size={40} className="text-green-400"/>}
                <div>
                  <h2 className="text-2xl font-bold">{result.isFake ? "Potential FAKE NEWS" : "Likely REAL NEWS"}</h2>
                  <p className="text-white/60">Confidence: {result.confidence}%</p>
                </div>
              </div>
              <p className="mt-2 text-lg">{result.reason}</p>
            </motion.div>
          )}
        </div>

        {/* History Sidebar */}
        <div className="glass p-6 rounded-2xl h-fit">
          <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-2">
            <History size={20} />
            <h3 className="font-bold text-lg">Recent Checks</h3>
          </div>
          <div className="space-y-3">
            {history.map((item) => (
              <div key={item._id} className="p-3 rounded-lg bg-white/5 text-sm hover:bg-white/10 transition">
                <div className="flex justify-between mb-1">
                  <span className={item.isFake ? "text-red-400 font-bold" : "text-green-400 font-bold"}>
                    {item.isFake ? "FAKE" : "REAL"}
                  </span>
                  <span className="text-xs text-white/40">{new Date(item.date).toLocaleTimeString()}</span>
                </div>
                <p className="truncate text-white/70">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}