'use client';

import { useState } from 'react';

export default function SimplifiedCITSurvey() {
  const [feedback, setFeedback] = useState('');
  const [keys, setKeys] = useState(null);
  const [ciphertext, setCiphertext] = useState([]);
  const [decryptedText, setDecryptedText] = useState('');

  // --- MATH HELPERS ---
  const modPow = (base, exp, mod) => {
    let res = 1n;
    base = base % mod;
    while (exp > 0n) {
      if (exp % 2n === 1n) res = (res * base) % mod;
      exp = exp / 2n;
      base = (base * base) % mod;
    }
    return res;
  };

  const modInverse = (a, m) => {
    let m0 = m, y = 0n, x = 1n;
    if (m === 1n) return 0n;
    while (a > 1n) {
      let q = a / m;
      let t = m;
      m = a % m;
      a = t;
      t = y;
      y = x - q * y;
      x = t;
    }
    if (x < 0n) x += m0;
    return x;
  };

  // --- CORE ACTIONS ---
  const handleGenerate = () => {
    const p = 3203n; 
    const g = 2n;    
    const x = BigInt(Math.floor(Math.random() * 1000) + 2); 
    const y = modPow(g, x, p);
    setKeys({ p, g, x, y });
    setCiphertext([]);
    setDecryptedText('');
  };

  const handleEncrypt = () => {
    if (!keys || !feedback) return;
    const encrypted = [];
    for (let i = 0; i < feedback.length; i++) {
      const m = BigInt(feedback.charCodeAt(i)); 
      const k = BigInt(Math.floor(Math.random() * 100) + 2); 
      const c1 = modPow(keys.g, k, keys.p);
      const c2 = (m * modPow(keys.y, k, keys.p)) % keys.p;
      encrypted.push({ c1: c1.toString(), c2: c2.toString() });
    }
    setCiphertext(encrypted);
    setDecryptedText('');
  };

  const handleDecrypt = () => {
    if (!keys || ciphertext.length === 0) return;
    let text = '';
    ciphertext.forEach((pair) => {
      const c1 = BigInt(pair.c1);
      const c2 = BigInt(pair.c2);
      const s = modPow(c1, keys.x, keys.p);
      const sInverse = modInverse(s, keys.p);
      const m = (c2 * sInverse) % keys.p;
      text += String.fromCharCode(Number(m));
    });
    setDecryptedText(text);
  };

  // --- UI ---
  return (
    <div className="min-h-screen p-8 bg-gray-50 text-gray-800 font-sans">
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-blue-800 border-b pb-4">
          CIT Feedback Survey: ElGamal Algorithm
        </h1>

        {/* 1. Generate Keys */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">1. Key Generation</h2>
            <button onClick={handleGenerate} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
              Generate Keys
            </button>
          </div>
          <div className="bg-blue-50 text-blue-900 p-3 rounded text-sm mb-4 font-mono">
            <strong>Formula:</strong> Public Key (y) = g^x mod p
          </div>
          {keys && (
            <div className="grid grid-cols-2 gap-4 font-mono text-sm">
              <div className="p-3 border rounded bg-gray-50">
                <p className="font-bold text-green-700 mb-1">Public Key (p, g, y)</p>
                <p>p = {keys.p.toString()}</p>
                <p>g = {keys.g.toString()}</p>
                <p>y = {keys.y.toString()}</p>
              </div>
              <div className="p-3 border rounded bg-gray-50">
                <p className="font-bold text-red-600 mb-1">Private Key (x)</p>
                <p>x = {keys.x.toString()}</p>
              </div>
            </div>
          )}
        </div>

        {/* 2. Encrypt */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">2. Encrypt Feedback</h2>
            <button 
              onClick={handleEncrypt} 
              disabled={!keys || !feedback}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-300"
            >
              Encrypt Data
            </button>
          </div>
          <div className="bg-green-50 text-green-900 p-3 rounded text-sm mb-4 font-mono">
            <strong>Formulas:</strong> <br/>
            Hint (c1) = g^k mod p <br/>
            Mask (c2) = message * y^k mod p
          </div>
          <input 
            type="text" 
            placeholder="Type your CIT feedback here..." 
            className="w-full border p-3 rounded mb-4"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
          />
          {ciphertext.length > 0 && (
            <div className="p-3 bg-gray-100 rounded text-sm font-mono overflow-auto max-h-32">
              <span className="font-bold text-gray-700">Ciphertext (c1, c2) array:</span><br/>
              {ciphertext.map(c => `(${c.c1}, ${c.c2}) `)}
            </div>
          )}
        </div>

        {/* 3. Decrypt */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">3. Decrypt on Server</h2>
            <button 
              onClick={handleDecrypt}
              disabled={ciphertext.length === 0}
              className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 disabled:bg-gray-300"
            >
              Decrypt Data
            </button>
          </div>
          <div className="bg-purple-50 text-purple-900 p-3 rounded text-sm mb-4 font-mono">
            <strong>Formula:</strong> message = c2 * (c1^x)^-1 mod p
          </div>
          {decryptedText && (
            <div className="p-4 bg-green-100 border-green-300 border rounded text-lg text-green-800 font-bold text-center">
              "{decryptedText}"
            </div>
          )}
        </div>

      </div>
    </div>
  );
}