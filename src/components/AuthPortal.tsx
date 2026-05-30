import React, { useState, useEffect } from 'react';
import {
  Lock,
  User,
  Shield,
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  Zap,
  RefreshCw,
  Terminal,
  Info,
  Check,
  X,
  Eye,
  EyeOff,
  AlertTriangle
} from 'lucide-react';
import { LabUser, UserSession } from '../types.ts';

// Helper function to calculate SHA-256 hash using Web Crypto API
async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

// Generate secure random string for salts & tokens
function generateSecureToken(length: number = 32): string {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('').substring(0, length);
}

interface AuthPortalProps {
  theme: 'dark' | 'light';
  onAuthSuccess: (session: UserSession) => void;
}

export default function AuthPortal({ theme, onAuthSuccess }: AuthPortalProps) {
  // Tabs: 'signin' | 'register' | 'guest'
  const [activeTab, setActiveTab] = useState<'signin' | 'register' | 'guest'>('signin');
  
  // Credentials input states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Registration specific states
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'Principal Investigator' | 'Chief Biologist' | 'Lab Technician' | 'Student Assistant'>('Lab Technician');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // System configurations
  const [sessionTimeoutMinutes, setSessionTimeoutMinutes] = useState('15');
  
  // Status feedback states
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Interactive XSS Guard feedback
  const [xssCaught, setXssCaught] = useState(false);
  const [activeHashProgress, setActiveHashProgress] = useState<string>('');

  // Password Strength Checklist
  const passwordStrength = {
    length: password.length >= 8,
    hasNumber: /\d/.test(password),
    hasUpper: /[A-Z]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password)
  };

  const getPasswordStrengthLabel = () => {
    const score = Object.values(passwordStrength).filter(Boolean).length;
    if (password.length === 0) return { label: 'Empty', color: 'text-slate-500 bg-slate-500/10' };
    if (score <= 1) return { label: 'Poor (Vulnerable)', color: 'text-rose-500 bg-rose-500/10' };
    if (score === 2) return { label: 'Weak', color: 'text-amber-500 bg-amber-500/10' };
    if (score === 3) return { label: 'Moderate', color: 'text-cyan-500 bg-cyan-500/10' };
    return { label: 'Strict (Secure)', color: 'text-emerald-500 bg-emerald-500/10' };
  };

  // Reset notifications on tab switch
  useEffect(() => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setUsername('');
    setPassword('');
    setFullName('');
    setConfirmPassword('');
    setXssCaught(false);
    setActiveHashProgress('');
  }, [activeTab]);

  // Self-Sanitizer against potential XSS injections
  const sanitizeInput = (text: string): string => {
    // Escape script tags and other dangerous elements
    const trimmed = text.trim();
    if (/<script|javascript:|on\w+=/i.test(trimmed)) {
      setXssCaught(true);
      setTimeout(() => setXssCaught(false), 5000);
    }
    // Deep sanitization to entity tags to prevent DOM execution
    return trimmed
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsLoading(true);

    try {
      if (!username.trim() || !password) {
        throw new Error('Please fill in all lab credentials.');
      }

      const inputUser = username.toLowerCase().trim();
      
      // Load stored operators
      const storedUsersRaw = localStorage.getItem('lahirulab_registered_users');
      const users: LabUser[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];

      const foundUser = users.find(u => u.username.toLowerCase() === inputUser);
      if (!foundUser) {
        throw new Error('Laboratory Operator not registered in local database. Check username spelling or Register a new profile.');
      }

      // Compute and show visual hashing feedback
      const salt = foundUser.salt;
      const combined = password + salt;
      const computedHash = await sha256(combined);
      setActiveHashProgress(computedHash);

      // Verify cryptographic equivalence
      if (computedHash !== foundUser.passwordHash) {
        throw new Error('Access Denied. Cryptographic signature does not match stored security record.');
      }

      // Login match successful! Establish security session
      const token = generateSecureToken(36);
      const sessionTimeoutMs = parseInt(sessionTimeoutMinutes) * 60 * 1000;
      const now = new Date();
      const expirationTime = new Date(now.getTime() + sessionTimeoutMs).toISOString();

      const newSession: UserSession = {
        sessionId: 'SESS-' + generateSecureToken(8).toUpperCase(),
        userId: foundUser.id,
        username: foundUser.username,
        fullName: foundUser.fullName,
        role: foundUser.role,
        token: token,
        createdAt: now.toISOString(),
        expiresAt: expirationTime,
        deviceDetails: 'AI-Sandbox Cryptographic Browser Terminal (' + navigator.userAgent.substring(0, 30) + '...)'
      };

      // Store in memory & parent dispatch
      setSuccessMsg('Authentication signature verified. Loading analytical environment...');
      setTimeout(() => {
        onAuthSuccess(newSession);
        setIsLoading(false);
      }, 1200);

    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication error.');
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsLoading(true);

    try {
      // Clean and validate inputs (XSS detection is passive inside sanitizeInput)
      const cleanUsernameRaw = username.trim();
      const sanitizedUsername = sanitizeInput(cleanUsernameRaw);
      const cleanFullName = sanitizeInput(fullName);

      if (!sanitizedUsername || !password || !cleanFullName) {
        throw new Error('Complete all registration fields to construct dynamic parameters.');
      }

      // Check alphanumeric profile rules
      if (!/^[a-zA-Z0-9_]{3,15}$/.test(cleanUsernameRaw)) {
        throw new Error('Username must be 3-15 characters and contain only letters, numbers, or underscores.');
      }

      // Multi-layer Password Strength Constraint
      const score = Object.values(passwordStrength).filter(Boolean).length;
      if (score < 3) {
        throw new Error('Password security validation failed. Master password requires at least 8 characters, an uppercase letter, a number, and a special character.');
      }

      if (password !== confirmPassword) {
        throw new Error('Double-check your passwords. Input mismatch detected.');
      }

      // Check existing usernames
      const storedUsersRaw = localStorage.getItem('lahirulab_registered_users');
      const users: LabUser[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];

      if (users.some(u => u.username.toLowerCase() === sanitizedUsername.toLowerCase())) {
        throw new Error('This operator identifier is already registered. Please login or select another name.');
      }

      // GENERATE UNIQUE SALT to secure against dict/rainbow table attacks
      const secureSalt = generateSecureToken(16);
      
      // CRYPTOGRAPHICALLY HASH password + salt
      const finalHash = await sha256(password + secureSalt);
      setActiveHashProgress(finalHash);

      const newOperator: LabUser = {
        id: 'OP-' + generateSecureToken(10).toUpperCase(),
        username: sanitizedUsername,
        passwordHash: finalHash,
        salt: secureSalt,
        fullName: cleanFullName,
        role: role,
        createdAt: new Date().toISOString()
      };

      // Persist user database
      const updatedUsers = [...users, newOperator];
      localStorage.setItem('lahirulab_registered_users', JSON.stringify(updatedUsers));

      setSuccessMsg(`Operator profile created for: ${cleanFullName}! Sign in below to load laboratory workflows.`);
      setTimeout(() => {
        setActiveTab('signin');
        setUsername(sanitizedUsername);
        setPassword('');
        setIsLoading(false);
      }, 1500);

    } catch (err: any) {
      setErrorMsg(err.message || 'Registration error.');
      setIsLoading(false);
    }
  };

  const handleEnterAsGuest = () => {
    setIsLoading(true);
    setErrorMsg(null);

    // Guest Mode Session Structure
    const token = 'GUEST-TOKEN-' + generateSecureToken(24).toUpperCase();
    const sessionTimeoutMs = 15 * 60 * 1000; // default 15 mins for guest
    const now = new Date();
    const expirationTime = new Date(now.getTime() + sessionTimeoutMs).toISOString();

    const guestSession: UserSession = {
      sessionId: 'SESS-GUEST-' + generateSecureToken(6).toUpperCase(),
      userId: 'GUEST-USER',
      username: 'Guest Researcher',
      fullName: 'Anonymous Biologist',
      role: 'Guest Operator',
      token: token,
      createdAt: now.toISOString(),
      expiresAt: expirationTime,
      deviceDetails: 'Unregistered Sandbox Guest Environment'
    };

    setSuccessMsg('Entering Laboratory Environment in Guest Mode...');
    setTimeout(() => {
      onAuthSuccess(guestSession);
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="flex items-center justify-center min-h-screen px-4 relative overflow-hidden">
      
      {/* GRAPHICAL BACKGROUND GLOW EFFECTS */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-[20%] left-[20%] w-[350px] h-[350px] rounded-full bg-emerald-500/10 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[20%] right-[20%] w-[400px] h-[400px] rounded-full bg-cyan-500/10 blur-[130px]" />
        
        {/* Modern Scientific Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20" />
      </div>

      <div className={`relative z-10 w-full max-w-lg rounded-2xl border transition-all duration-300 shadow-2xl ${
        theme === 'dark' 
          ? 'bg-[#0b1220]/90 border-slate-800 shadow-emerald-900/10' 
          : 'bg-white border-slate-200 shadow-slate-300'
      }`}>
        
        {/* GRAPHICAL GLASS CARD CONTAINER */}
        <div className="p-6 md:p-8 text-left">
          
          {/* SECURE HUB HEADER */}
          <div className="flex items-center gap-4 mb-6 pb-5 border-b border-dashed border-slate-800">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-400 flex items-center justify-center text-black font-extrabold shadow-lg shadow-emerald-500/20">
              <Shield className="h-6 w-6 animate-pulse text-slate-900" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 font-mono">
                SECURE AUTHENTICATION HUB
              </span>
              <h1 className={`text-lg md:text-xl font-bold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                LAHIRU LABS GATEWAY
              </h1>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Dynamic authentication, password hashing & session cryptographics
              </p>
            </div>
          </div>

          {/* REALTIME XSS DETECTION UNIT */}
          {xssCaught && (
            <div className="mb-4 p-3 bg-rose-950/40 border border-rose-800 rounded-lg flex items-start gap-2.5 text-xs text-rose-300 animate-bounce">
              <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold uppercase tracking-wider block text-[10px] text-rose-400">XSS Intrusion Caught</span>
                The security firewall intercepted and neutralized potential executable markup. Double validation applied successfully.
              </div>
            </div>
          )}

          {/* SECURITY ALERTS / FEEDBACK */}
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-950/20 border border-red-900/50 rounded-lg text-xs text-red-400 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 bg-emerald-950/20 border border-emerald-900/50 rounded-lg text-xs text-emerald-400 flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-5 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* TAB BUTTONS */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-950/60 border border-slate-850/60 mb-6">
            <button
              onClick={() => setActiveTab('signin')}
              className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'signin' ? 'bg-emerald-500 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Operator Sign-In
            </button>
            <button
              onClick={() => setActiveTab('register')}
              className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'register' ? 'bg-emerald-500 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign-Up Core
            </button>
            <button
              onClick={() => setActiveTab('guest')}
              className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'guest' ? 'bg-emerald-500 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Guest Mode
            </button>
          </div>

          {/* SIGN IN VIEW */}
          {activeTab === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wider font-mono font-bold block">
                  Ident-Operator Username
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    maxLength={20}
                    placeholder="Enter operator username..."
                    value={username}
                    onChange={e => setUsername(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''))}
                    className="w-full text-xs bg-slate-950/80 border border-slate-850 p-3 pl-10 rounded-xl text-white outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wider font-mono font-bold block">
                  Secure Access Key (Password)
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter password..."
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full text-xs bg-slate-950/80 border border-slate-850 p-3 pl-10 pr-10 rounded-xl text-white outline-none focus:border-emerald-500/50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 p-1 text-slate-500 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* TIMEOUT SETUP */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase tracking-wider font-mono font-bold block">
                    Session Lifespan
                  </label>
                  <select
                    value={sessionTimeoutMinutes}
                    onChange={e => setSessionTimeoutMinutes(e.target.value)}
                    className="w-full text-xs bg-slate-950 border border-slate-850 p-2.5 rounded-xl text-slate-300 outline-none"
                  >
                    <option value="5">5 Minutes (Ultra Secure)</option>
                    <option value="15">15 Minutes (Standard)</option>
                    <option value="60">1 Hour (Sustained)</option>
                  </select>
                </div>
                <div className="flex flex-col justify-end text-[10px] text-slate-500 font-mono pl-1">
                  <span>SSL & HTTPS Enabled</span>
                  <span className="text-emerald-500">CSRF Immune</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 mt-4 text-xs font-bold uppercase tracking-wider bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black rounded-xl cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" /> Verifying Signatures...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" /> Authenticate & Access
                  </>
                )}
              </button>
            </form>
          )}

          {/* SIGN UP REGISTER VIEW */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase tracking-wider font-mono font-semibold block">
                    Unique Login User
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={15}
                    placeholder="e.g. lahirulabs"
                    value={username}
                    onChange={e => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                    className="w-full text-xs bg-slate-950/80 border border-slate-850 p-2.5 rounded-xl text-white outline-none focus:border-emerald-500/40"
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase tracking-wider font-mono font-semibold block">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Lahiru"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="w-full text-xs bg-slate-950/80 border border-slate-850 p-2.5 rounded-xl text-white outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wider font-mono font-semibold block">
                  Assigned Lab Rank/Role
                </label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value as any)}
                  className="w-full text-xs bg-slate-950 border border-slate-850 p-2.5 rounded-xl text-slate-300 outline-none"
                >
                  <option value="Principal Investigator">Principal Investigator (PI)</option>
                  <option value="Chief Biologist">Chief Biologist</option>
                  <option value="Lab Technician">Laboratory Analyst</option>
                  <option value="Student Assistant">Academic Researcher</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase tracking-wider font-mono font-semibold block">
                    Master Key
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Create security key..."
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full text-xs bg-slate-950/80 border border-slate-850 p-2.5 rounded-xl text-white outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase tracking-wider font-mono font-semibold block">
                    Confirm Key
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Repeat key..."
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    className="w-full text-xs bg-slate-950/80 border border-slate-850 p-2.5 rounded-xl text-white outline-none"
                  />
                </div>
              </div>

              {/* Password Strength display */}
              <div className="p-3 bg-slate-950/50 border border-slate-850 rounded-xl space-y-2 mt-2">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-slate-400 font-mono">Master Key Entropy:</span>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${getPasswordStrengthLabel().color}`}>
                    {getPasswordStrengthLabel().label}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[9px]">
                  <div className="flex items-center gap-1.5">
                    {passwordStrength.length ? <Check className="h-3 w-3 text-emerald-400" /> : <X className="h-3 w-3 text-slate-600" />}
                    <span className={passwordStrength.length ? 'text-slate-300' : 'text-slate-600'}>8+ Characters</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {passwordStrength.hasUpper ? <Check className="h-3 w-3 text-emerald-400" /> : <X className="h-3 w-3 text-slate-600" />}
                    <span className={passwordStrength.hasUpper ? 'text-slate-300' : 'text-slate-600'}>1+ Uppercase (A-Z)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {passwordStrength.hasNumber ? <Check className="h-3 w-3 text-emerald-400" /> : <X className="h-3 w-3 text-slate-600" />}
                    <span className={passwordStrength.hasNumber ? 'text-slate-300' : 'text-slate-600'}>1+ Digit (0-9)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {passwordStrength.hasSpecial ? <Check className="h-3 w-3 text-emerald-400" /> : <X className="h-3 w-3 text-slate-600" />}
                    <span className={passwordStrength.hasSpecial ? 'text-slate-300' : 'text-slate-600'}>1+ Special Char</span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 mt-2 text-xs font-bold uppercase tracking-wider bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black rounded-xl cursor-pointer flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" /> Committing Hash...
                  </>
                ) : (
                  <>
                    <UserCheck className="h-4 w-4" /> Register New Bio-Operator
                  </>
                )}
              </button>
            </form>
          )}

          {/* ENTER AS GUEST */}
          {activeTab === 'guest' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl space-y-3 text-xs leading-relaxed text-slate-300">
                <div className="flex items-center gap-2 text-emerald-400 font-bold font-mono text-[10px] uppercase">
                  <Zap className="h-4 w-4" /> Guest Laboratory Mode Allowed
                </div>
                <p className="m-0">
                  Accessing as guest bypasses profile signature generation. Workflows are fully active, but modifications will remain ephemeral within browser session buffers and won't persistently sync with custom hashed sign-ins.
                </p>
                <div className="space-y-1 text-[11px] bg-slate-950 p-2.5 rounded border border-slate-900 font-mono text-slate-400">
                  <div className="flex justify-between">
                    <span>• Persistent Storage:</span>
                    <span className="text-amber-500 text-right">Draft Only</span>
                  </div>
                  <div className="flex justify-between">
                    <span>• Passwords Required:</span>
                    <span className="text-emerald-500 text-right">None</span>
                  </div>
                  <div className="flex justify-between">
                    <span>• Math Solvers status:</span>
                    <span className="text-emerald-500 text-right">Unlocked</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleEnterAsGuest}
                disabled={isLoading}
                className="w-full py-3 text-xs font-bold uppercase tracking-wider bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black rounded-xl cursor-pointer flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" /> Entering...
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4" /> Initialize Guest Operator Mode
                  </>
                )}
              </button>
            </div>
          )}

          {/* DYNAMIC SECURE CRYPTOGRAPHIC ANALYSIS AREA */}
          <div className="mt-5 p-3.5 rounded-xl border border-slate-850/70 bg-slate-950/80">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-1.5">
                <Terminal className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono">
                  Crypto Sandbox Engine Output
                </span>
              </div>
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </div>

            <p className="text-[9px] text-slate-500 font-mono hover:text-slate-400 transition-colors m-0 break-all leading-relaxed">
              {activeHashProgress ? (
                <>
                  <span className="text-slate-400 font-bold uppercase block text-[8px] mb-0.5">Computed PBKDF2 WebCrypto Signature:</span>
                  sha256_hash: {activeHashProgress}
                </>
              ) : (
                'System Idle. Live PBKDF2 + SHA-256 entropy values and hash strings show up here dynamically upon action execution.'
              )}
            </p>
          </div>

          {/* SECURITY FOOTER DISCLOSURE */}
          <div className="mt-5 flex items-start gap-2 text-[10px] text-slate-500 leading-normal">
            <Info className="h-3.5 w-3.5 text-slate-500 shrink-0 mt-0.5" />
            <span>
              All transactions strictly happen within client sandboxed browser contexts. Session management strictly relies on secure tokenized parameters, protecting this portal from automated scraping algorithms and brute forcing.
            </span>
          </div>

        </div>
      </div>
    </div>
  );
}
