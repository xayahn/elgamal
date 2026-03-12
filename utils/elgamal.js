// File: utils/elgamal.js

export const modPow = (base, exp, mod) => {
  let res = 1n;
  base = base % mod;
  while (exp > 0n) {
    if (exp % 2n === 1n) res = (res * base) % mod;
    exp = exp / 2n;
    base = (base * base) % mod;
  }
  return res;
};

export const modInverse = (a, m) => {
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

export const generateElGamalKeys = () => {
  const p = 3203n; 
  const g = 2n;    
  const x = BigInt(Math.floor(Math.random() * 1000) + 2); 
  const y = modPow(g, x, p);
  
  return { p, g, x, y };
};

// UPDATED: Now returns the step-by-step math for encryption
export const encryptText = (text, keys) => {
  const steps = [];
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const m = BigInt(text.charCodeAt(i)); 
    const k = BigInt(Math.floor(Math.random() * 100) + 2); 
    const c1 = modPow(keys.g, k, keys.p);
    const yToTheK = modPow(keys.y, k, keys.p);
    const c2 = (m * yToTheK) % keys.p;

    steps.push({
      char,
      m: m.toString(),
      k: k.toString(),
      c1: c1.toString(),
      c2: c2.toString()
    });
  }
  return steps;
};

// UPDATED: Now returns the step-by-step math for decryption
export const decryptText = (encryptedSteps, keys) => {
  const steps = [];

  encryptedSteps.forEach((step) => {
    const c1 = BigInt(step.c1);
    const c2 = BigInt(step.c2);
    
    // The Math
    const s = modPow(c1, keys.x, keys.p);
    const sInverse = modInverse(s, keys.p);
    const m = (c2 * sInverse) % keys.p;
    const char = String.fromCharCode(Number(m));

    steps.push({
      c1: step.c1,
      c2: step.c2,
      s: s.toString(),
      sInverse: sInverse.toString(),
      m: m.toString(),
      char
    });
  });

  return steps;
};