import React, { useState } from 'react';
import {
  Code,
  Key,
  Copy,
  Check,
  Terminal,
  Play,
  Sparkles,
  BookOpen,
  Send,
  Download,
  QrCode,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { api } from '../../services/api';

export const DeveloperHub: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState(false);
  const [activeSnippetTab, setActiveSnippetTab] = useState<'curl' | 'node' | 'python' | 'javascript'>('curl');
  const [snippetCopied, setSnippetCopied] = useState(false);

  // Playground state
  const [sandboxFile, setSandboxFile] = useState<File | null>(null);
  const [sandboxMode, setSandboxMode] = useState('PUBLIC');
  const [sandboxRes, setSandboxRes] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const generateNewKey = async () => {
    try {
      const res = await fetch('/api/v1/keys/generate', { method: 'POST' });
      const data = await res.json();
      setApiKey(data.apiKey);
    } catch (err) {
      console.error(err);
    }
  };

  const copyKey = () => {
    if (!apiKey) return;
    navigator.clipboard.writeText(apiKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const currentKeyStr = apiKey || 'bs_live_YOUR_API_KEY_HERE';
  const baseUrl = window.location.origin;

  const codeSnippets = {
    curl: `# 1. Upload File & Generate BlinkSend Share ID
curl -X POST ${baseUrl}/api/v1/files/upload \\
  -H "X-API-Key: ${currentKeyStr}" \\
  -F "file=@/path/to/document.pdf" \\
  -F "shareMode=PUBLIC" \\
  -F "expirationOption=7d"

# 2. Generate Programmatic QR Code Image (PNG / SVG)
curl "${baseUrl}/api/v1/qr/generate?shareId=YOUR_SHARE_ID&format=svg" -o qr.svg`,

    node: `import fs from 'fs';
import FormData from 'form-data';
import fetch from 'node-fetch';

async function shareFileWithQR() {
  const form = new FormData();
  form.append('file', fs.createReadStream('./document.pdf'));
  form.append('shareMode', 'PUBLIC');

  const response = await fetch('${baseUrl}/api/v1/files/upload', {
    method: 'POST',
    headers: {
      'X-API-Key': '${currentKeyStr}',
      ...form.getHeaders(),
    },
    body: form,
  });

  const data = await response.json();
  console.log('Share URL:', data.data.shareUrl);
  console.log('QR Image URL:', data.data.qrCodeUrl);
}

shareFileWithQR();`,

    python: `import requests

API_KEY = "${currentKeyStr}"
URL = "${baseUrl}/api/v1/files/upload"

files = {'file': open('document.pdf', 'rb')}
headers = {'X-API-Key': API_KEY}
data = {'shareMode': 'PUBLIC', 'expirationOption': '7d'}

response = requests.post(URL, headers=headers, files=files, data=data)
res_data = response.json()

print("Share Link:", res_data['data']['shareUrl'])
print("Direct QR Code:", res_data['data']['qrCodeUrl'])`,

    javascript: `// Browser / React Integration
async function uploadAndGetQR(file) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('shareMode', 'PUBLIC');

  const res = await fetch('${baseUrl}/api/v1/files/upload', {
    method: 'POST',
    headers: {
      'X-API-Key': '${currentKeyStr}',
    },
    body: formData,
  });

  const { data } = await res.json();
  return data; // returns { shareId, shareUrl, qrCodeUrl, downloadUrl }
}`,
  };

  const copySnippet = () => {
    navigator.clipboard.writeText(codeSnippets[activeSnippetTab]);
    setSnippetCopied(true);
    setTimeout(() => setSnippetCopied(false), 2000);
  };

  const runSandbox = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sandboxFile) return;
    setLoading(true);
    setSandboxRes(null);

    const formData = new FormData();
    formData.append('file', sandboxFile);
    formData.append('shareMode', sandboxMode);

    try {
      const activeKey = apiKey || 'bs_live_demo_key';
      const res = await fetch('/api/v1/files/upload', {
        method: 'POST',
        headers: {
          'X-API-Key': activeKey,
        },
        body: formData,
      });
      const data = await res.json();
      setSandboxRes(data);
    } catch (err: any) {
      setSandboxRes({ error: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-zinc-800 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-300 text-[11px] font-mono border border-zinc-700 mb-2">
              <Zap className="w-3 h-3 text-emerald-400" /> Developer API & SDK v1.0
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-100">
              Integrate BlinkSend into Your Applications
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-xl">
              Programmatically upload files, generate vector SVG/PNG QR codes, and receive telemetry events in your Node.js, Python, or Web projects.
            </p>
          </div>

          <button
            onClick={generateNewKey}
            className="px-4 py-2.5 bg-zinc-100 text-zinc-900 hover:bg-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-2 shrink-0"
          >
            <Key className="w-4 h-4" />
            <span>Generate API Key</span>
          </button>
        </div>

        {/* API Key Box */}
        {apiKey && (
          <div className="mt-6 p-4 bg-zinc-900/90 border border-emerald-500/30 rounded-2xl flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[10px] text-zinc-400 uppercase font-mono tracking-wider">Your Developer API Key</div>
              <div className="text-sm font-mono text-emerald-400 font-bold truncate mt-0.5">{apiKey}</div>
            </div>
            <button
              onClick={copyKey}
              className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-lg flex items-center gap-1.5 shrink-0"
            >
              {copiedKey ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copiedKey ? 'Copied' : 'Copy Key'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Code Snippet Library */}
      <div className="glass-panel p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-zinc-800 pb-3">
          <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
            <Code className="w-4 h-4 text-zinc-400" />
            SDK Code Snippet Library
          </h3>

          <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-xl border border-zinc-800">
            {[
              { id: 'curl', label: 'cURL' },
              { id: 'node', label: 'Node.js' },
              { id: 'python', label: 'Python' },
              { id: 'javascript', label: 'JavaScript' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSnippetTab(tab.id as any)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  activeSnippetTab === tab.id
                    ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Code Block Container */}
        <div className="relative">
          <pre className="bg-zinc-950 p-5 rounded-2xl text-xs font-mono text-zinc-300 overflow-x-auto border border-zinc-800 leading-relaxed">
            <code>{codeSnippets[activeSnippetTab]}</code>
          </pre>

          <button
            onClick={copySnippet}
            className="absolute top-3 right-3 px-3 py-1.5 bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold rounded-lg flex items-center gap-1.5 border border-zinc-700 backdrop-blur-sm"
          >
            {snippetCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{snippetCopied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>
      </div>

      {/* Interactive API Sandbox */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form onSubmit={runSandbox} className="glass-panel p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
            <Send className="w-4 h-4 text-zinc-400" />
            Interactive API Sandbox
          </h3>
          <p className="text-xs text-zinc-400">Test the `/api/v1/files/upload` endpoint live right here.</p>

          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1">Select File to Upload</label>
            <input
              type="file"
              required
              onChange={(e) => e.target.files && setSandboxFile(e.target.files[0])}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1">Access Mode</label>
            <select
              value={sandboxMode}
              onChange={(e) => setSandboxMode(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none"
            >
              <option value="PUBLIC">PUBLIC</option>
              <option value="PRIVATE">PRIVATE</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-zinc-100 text-zinc-900 hover:bg-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-2"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{loading ? 'Sending Request...' : 'Send API Request'}</span>
          </button>
        </form>

        {/* Response Inspector */}
        <div className="glass-panel p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-3 flex flex-col">
          <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-zinc-400" />
            API Response Payload
          </h3>

          <div className="flex-1 bg-zinc-950 p-4 rounded-2xl font-mono text-xs text-emerald-400 overflow-y-auto border border-zinc-800 min-h-[160px]">
            {sandboxRes ? (
              <pre>{JSON.stringify(sandboxRes, null, 2)}</pre>
            ) : (
              <span className="text-zinc-600">// API response will appear here after sending request...</span>
            )}
          </div>
        </div>
      </div>

      {/* REST Endpoints Reference Table */}
      <div className="glass-panel p-6 rounded-3xl border border-zinc-800 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-zinc-400" />
          REST API v1 Reference
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 uppercase text-[10px]">
                <th className="py-2.5 px-3">Method</th>
                <th className="py-2.5 px-3">Endpoint</th>
                <th className="py-2.5 px-3">Auth Required</th>
                <th className="py-2.5 px-3">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
              <tr>
                <td className="py-2.5 px-3 font-bold text-emerald-400">POST</td>
                <td className="py-2.5 px-3">/api/v1/files/upload</td>
                <td className="py-2.5 px-3 text-zinc-400">X-API-Key</td>
                <td className="py-2.5 px-3 font-sans">Upload file & generate BlinkSend share token</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-sky-400">GET</td>
                <td className="py-2.5 px-3">/api/v1/files/:shareId</td>
                <td className="py-2.5 px-3 text-zinc-400">X-API-Key</td>
                <td className="py-2.5 px-3 font-sans">Query file metadata & scan counts</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-sky-400">GET</td>
                <td className="py-2.5 px-3">/api/v1/qr/generate</td>
                <td className="py-2.5 px-3 text-zinc-500">None</td>
                <td className="py-2.5 px-3 font-sans">Generate high-res PNG / SVG QR stream</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-sky-400">GET</td>
                <td className="py-2.5 px-3">/api/v1/telemetry/:shareId</td>
                <td className="py-2.5 px-3 text-zinc-400">X-API-Key</td>
                <td className="py-2.5 px-3 font-sans">Fetch real-time telemetry scan events</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
