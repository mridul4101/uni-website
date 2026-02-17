import React, { useState, useEffect, useCallback } from 'react';
import { 
  Library, 
  MapPin, 
  Users, 
  CheckCircle2, 
  LogOut, 
  User, 
  Clock, 
  AlertTriangle 
} from 'lucide-react';

// --- Mock Data ---
const LIBRARIES = [
  { id: 'central', name: 'Central Library', totalSeats: 40, icon: <Library className="w-6 h-6" /> },
  { id: 'eng', name: 'Engineering Library', totalSeats: 25, icon: <MapPin className="w-6 h-6" /> },
  { id: 'science', name: 'Science Hub', totalSeats: 30, icon: <Users className="w-6 h-6" /> },
];

const INITIAL_SEATS = (libId, count) => 
  Array.from({ length: count }, (_, i) => ({
    id: `${libId}-seat-${i + 1}`,
    number: i + 1,
    isOccupied: Math.random() > 0.8, // Randomly occupy some seats initially
    occupiedBy: null
  }));

export default function LibraryApp() {
  const [view, setView] = useState('landing'); // landing, map, login
  const [user, setUser] = useState(null);
  const [selectedLib, setSelectedLib] = useState(null);
  const [seats, setSeats] = useState({});
  const [activeSession, setActiveSession] = useState(null); // { seatId, startTime }
  const [showPrompt, setShowPrompt] = useState(false);
  const [promptTimer, setPromptTimer] = useState(null);

  // Initialize seats
  useEffect(() => {
    const initialStore = {};
    LIBRARIES.forEach(lib => {
      initialStore[lib.id] = INITIAL_SEATS(lib.id, lib.totalSeats);
    });
    setSeats(initialStore);
  }, []);

  // --- Core Logic: Anti-Waste System ---
  useEffect(() => {
    let timer;
    if (activeSession && !showPrompt) {
      // Logic: Trigger prompt after 30 mins (Simulated as 10 seconds for demo)
      timer = setTimeout(() => {
        setShowPrompt(true);
      }, 10000); 
    }
    return () => clearTimeout(timer);
  }, [activeSession, showPrompt]);

  useEffect(() => {
    let countdown;
    if (showPrompt) {
      // 5 minute grace period (Simulated as 5 seconds for demo)
      countdown = setTimeout(() => {
        handleCheckOut();
        alert("Session expired due to inactivity.");
      }, 5000);
    }
    return () => clearTimeout(countdown);
  }, [showPrompt]);

  const handleCheckIn = (seatId) => {
    if (!user) {
      setView('login');
      return;
    }
    if (activeSession) return;

    const updatedSeats = { ...seats };
    const seatIndex = updatedSeats[selectedLib.id].findIndex(s => s.id === seatId);
    
    updatedSeats[selectedLib.id][seatIndex].isOccupied = true;
    updatedSeats[selectedLib.id][seatIndex].occupiedBy = user.name;
    
    setSeats(updatedSeats);
    setActiveSession({ seatId, startTime: Date.now() });
  };

  const handleCheckOut = useCallback(() => {
    if (!activeSession) return;
    
    const updatedSeats = { ...seats };
    const [libId] = activeSession.seatId.split('-');
    const seatIndex = updatedSeats[libId].findIndex(s => s.id === activeSession.seatId);
    
    updatedSeats[libId][seatIndex].isOccupied = false;
    updatedSeats[libId][seatIndex].occupiedBy = null;
    
    setSeats(updatedSeats);
    setActiveSession(null);
    setShowPrompt(false);
  }, [activeSession, seats]);

  const confirmPresence = () => {
    setShowPrompt(false);
    // Timer resets automatically via the useEffect dependency
  };

  // --- Views ---

  const AuthView = () => (
    <div className="max-w-md mx-auto mt-20 p-8 bg-white rounded-xl shadow-lg border border-slate-100">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Student Login</h2>
      <input type="text" placeholder="Student ID" className="w-full p-3 mb-4 border rounded-lg outline-indigo-500" />
      <button 
        onClick={() => { setUser({ name: 'Alex' }); setView('landing'); }}
        className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
      >
        Sign In
      </button>
    </div>
  );

  const LandingView = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
      {LIBRARIES.map(lib => {
        const available = seats[lib.id]?.filter(s => !s.isOccupied).length;
        return (
          <div 
            key={lib.id}
            onClick={() => { setSelectedLib(lib); setView('map'); }}
            className="cursor-pointer bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-all group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                {lib.icon}
              </div>
              <span className="flex items-center text-green-600 text-sm font-bold bg-green-50 px-2 py-1 rounded-full">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                Live
              </span>
            </div>
            <h3 className="text-xl font-bold text-slate-800">{lib.name}</h3>
            <p className="text-slate-500 mt-2">
              <span className="text-indigo-600 font-bold">{available}</span> / {lib.totalSeats} seats available
            </p>
          </div>
        );
      })}
    </div>
  );

  const MapView = () => (
    <div className="p-6">
      <button onClick={() => setView('landing')} className="mb-6 text-indigo-600 flex items-center hover:underline">
        ← Back to Libraries
      </button>
      <div className="bg-white p-8 rounded-3xl shadow-inner border border-slate-100">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-slate-800">{selectedLib.name} Floor Plan</h2>
          <div className="flex gap-4 text-sm">
            <div className="flex items-center"><div className="w-3 h-3 bg-green-500 rounded-sm mr-2"></div> Available</div>
            <div className="flex items-center"><div className="w-3 h-3 bg-red-500 rounded-sm mr-2"></div> Occupied</div>
          </div>
        </div>
        
        <div className="grid grid-cols-5 gap-4 max-w-2xl mx-auto">
          {seats[selectedLib.id]?.map(seat => (
            <button
              key={seat.id}
              disabled={seat.isOccupied && seat.occupiedBy !== user?.name}
              onClick={() => handleCheckIn(seat.id)}
              className={`
                h-16 rounded-lg flex flex-col items-center justify-center transition-all relative
                ${seat.isOccupied 
                  ? (seat.occupiedBy === user?.name ? 'bg-indigo-600 text-white border-2 border-indigo-300' : 'bg-red-100 text-red-400 cursor-not-allowed') 
                  : 'bg-green-100 text-green-700 hover:bg-green-200 border-2 border-transparent'}
              `}
            >
              <span className="text-xs font-bold">Seat</span>
              <span className="text-lg font-bold">{seat.number}</span>
              {seat.occupiedBy === user?.name && <CheckCircle2 className="w-4 h-4 absolute -top-2 -right-2 bg-white text-indigo-600 rounded-full" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
      {/* Header */}
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-700 p-2 rounded-lg text-white">
            <Library size={24} />
          </div>
          <h1 className="text-xl font-black tracking-tight text-slate-800">UNI<span className="text-indigo-600">SEATS</span></h1>
        </div>
        
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full">
                <User size={16} />
                <span className="text-sm font-medium">{user.name}</span>
              </div>
              <button onClick={() => setUser(null)} className="text-slate-400 hover:text-red-500"><LogOut size={20}/></button>
            </div>
          ) : (
            <button onClick={() => setView('login')} className="bg-slate-800 text-white px-5 py-2 rounded-lg text-sm font-semibold">Login</button>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto mt-8">
        {view === 'landing' && <LandingView />}
        {view === 'map' && <MapView />}
        {view === 'login' && <AuthView />}
      </main>

      {/* Active Session Bar */}
      {activeSession && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-md px-4">
          <div className="bg-indigo-900 text-white p-4 rounded-2xl shadow-2xl flex justify-between items-center border border-indigo-700">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-700 rounded-lg animate-pulse">
                <Clock size={20} />
              </div>
              <div>
                <p className="text-xs text-indigo-300 font-bold uppercase tracking-wider">Active Session</p>
                <p className="text-sm font-medium">Seat {activeSession.seatId.split('-').pop()} • {selectedLib?.name}</p>
              </div>
            </div>
            <button 
              onClick={handleCheckOut}
              className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-sm font-bold transition"
            >
              Check-out
            </button>
          </div>
        </div>
      )}

      {/* Anti-Waste Pop-up */}
      {showPrompt && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center border border-white">
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={32} />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">Still studying?</h2>
            <p className="text-slate-500 mt-2 mb-6">We haven't seen any activity. Click below to keep your seat, or it will be released in 5 minutes.</p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={confirmPresence}
                className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition"
              >
                Yes, I'm still here
              </button>
              <button 
                onClick={handleCheckOut}
                className="w-full bg-slate-100 text-slate-600 py-3 rounded-xl font-semibold hover:bg-slate-200 transition"
              >
                I'm leaving now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}