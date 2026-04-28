import { useState, useEffect } from 'react';

type Entry = {
  id: string;
  title: string;
  body: string;
  date: string;
};

type View = 'default' | 'new' | 'view' | 'edit';

export default function App() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentView, setCurrentView] = useState<View>('default');
  const [selectedEntry, setSelectedEntry] = useState<Entry | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  // Load entries from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('galactica:entries');
    if (stored) {
      try {
        setEntries(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse entries", e);
      }
    }
  }, []);

  // Save entries to localStorage
  const saveToStorage = (newEntries: Entry[]) => {
    setEntries(newEntries);
    localStorage.setItem('galactica:entries', JSON.stringify(newEntries));
  };

  const handleNewEntry = () => {
    setTitle('');
    setBody('');
    setCurrentView('new');
    setSelectedEntry(null);
  };

  const handleSave = () => {
    const now = new Date();
    const dateStr = now.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric'
    }).toUpperCase();

    const newEntry: Entry = {
      id: selectedEntry?.id || crypto.randomUUID(),
      title: title.trim() || 'untitled',
      body: body,
      date: selectedEntry?.date || dateStr
    };

    let updatedEntries;
    if (currentView === 'edit' && selectedEntry) {
      updatedEntries = entries.map(e => e.id === selectedEntry.id ? newEntry : e);
    } else {
      updatedEntries = [newEntry, ...entries];
    }

    saveToStorage(updatedEntries);
    setSelectedEntry(newEntry);
    setCurrentView('view');
  };

  const handleCancel = () => {
    if (currentView === 'edit') {
      setCurrentView('view');
    } else {
      setCurrentView('default');
    }
  };

  const handleEdit = () => {
    if (selectedEntry) {
      setTitle(selectedEntry.title);
      setBody(selectedEntry.body);
      setCurrentView('edit');
    }
  };

  const handleDelete = () => {
    if (selectedEntry) {
      const updatedEntries = entries.filter(e => e.id !== selectedEntry.id);
      saveToStorage(updatedEntries);
      setCurrentView('default');
      setSelectedEntry(null);
    }
  };

  const openEntry = (entry: Entry) => {
    setSelectedEntry(entry);
    setCurrentView('view');
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen font-space text-white relative overflow-hidden bg-black grid-bg">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 flex items-center justify-between px-8 z-50 border-b border-[#2a2a2a] bg-black">
        <div 
          className="text-[18px] tracking-[0.15em] font-normal cursor-pointer font-space"
          onClick={() => {
            setCurrentView('default');
            setSelectedEntry(null);
          }}
        >
          GALACTICA
        </div>
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-[24px] hover:text-[#7c6ff7] transition-colors"
        >
          ≡
        </button>
      </header>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-72 bg-[#0f0f0f] border-r border-[#2a2a2a] z-40 transition-transform duration-300 transform
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        pt-24 px-6 overflow-y-auto
      `}>
        <div className="text-[11px] text-[#666] tracking-widest uppercase mb-8 font-space">
          ENTRIES
        </div>
        <div className="space-y-6">
          {entries.length === 0 ? (
            <div className="text-[11px] text-[#555] italic font-space">No entries yet</div>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                onClick={() => openEntry(entry)}
                className="cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-3 mb-1">
                  <div className={`text-[13px] truncate font-space transition-colors ${selectedEntry?.id === entry.id ? 'text-[#7c6ff7]' : 'text-white group-hover:text-[#7c6ff7]'}`}>
                    {entry.title}
                  </div>
                  <div className="flex-shrink-0 bg-[rgba(22,163,74,0.1)] border border-[#16a34a] text-[#4ade80] text-[9px] px-1.5 py-0.5 uppercase font-space">
                    SAVED
                  </div>
                </div>
                <div className="text-[10px] text-[#555] font-space tracking-wider uppercase">{entry.date}</div>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Main Panel */}
      <main className={`
        min-h-screen pt-16 transition-all duration-300
        ${sidebarOpen ? 'md:pl-72' : 'pl-0'}
      `}>
        <div className="p-10 md:p-16">
          
          {currentView === 'default' && (
            <div className="space-y-12">
              <button 
                onClick={handleNewEntry}
                className="text-[11px] tracking-widest uppercase text-[#7c6ff7] hover:text-white transition-colors font-space"
              >
                [+ NEW ENTRY]
              </button>

              <div className="space-y-8">
                {entries.map((entry) => (
                  <div 
                    key={entry.id}
                    onClick={() => openEntry(entry)}
                    className="group cursor-pointer max-w-xl"
                  >
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <h2 className="text-[14px] text-white uppercase tracking-widest group-hover:text-[#7c6ff7] transition-colors font-space">
                        {entry.title}
                      </h2>
                      <div className="flex-shrink-0 bg-[rgba(22,163,74,0.1)] border border-[#16a34a] text-[#4ade80] text-[9px] px-1.5 py-0.5 uppercase font-space">
                        SAVED
                      </div>
                    </div>
                    <div className="text-[10px] text-[#555] font-space uppercase tracking-[0.2em]">
                      {entry.date}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(currentView === 'new' || currentView === 'edit') && (
            <div className="space-y-10 max-w-2xl">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="untitled"
                className="w-full bg-transparent border-b border-[#2a2a2a] focus:border-[#7c6ff7] outline-none py-2 text-[14px] text-white placeholder-[#555] transition-colors font-space"
                autoFocus
              />
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="write here..."
                className="w-full h-[60vh] bg-transparent outline-none font-courier text-[13px] leading-[1.8] text-[#cccccc] placeholder-[#555] resize-none"
              />
              <div className="flex items-center gap-8">
                <button 
                  onClick={handleSave}
                  className="bg-[#7c6ff7] hover:opacity-90 text-white text-[11px] tracking-widest uppercase px-6 py-2 transition-all font-space"
                >
                  {currentView === 'edit' ? '[ save changes ]' : '[ save ]'}
                </button>
                <button 
                  onClick={handleCancel}
                  className="text-[#555] hover:text-white text-[11px] tracking-widest uppercase transition-colors font-space"
                >
                  [ cancel ]
                </button>
              </div>
            </div>
          )}

          {currentView === 'view' && selectedEntry && (
            <div className="space-y-10 max-w-2xl">
              <div>
                <h1 className="text-[14px] text-white mb-2 font-space uppercase tracking-widest">{selectedEntry.title}</h1>
                <div className="text-[10px] text-[#555] font-space uppercase tracking-[0.2em]">{selectedEntry.date}</div>
              </div>
              
              <div className="font-courier text-[13px] leading-[1.8] text-[#cccccc] whitespace-pre-wrap">
                {selectedEntry.body}
              </div>

              <div className="flex items-center gap-6 pt-12 border-t border-[#2a2a2a]">
                <button 
                  onClick={handleEdit}
                  className="text-[#555] hover:text-[#7c6ff7] text-[10px] font-space tracking-widest uppercase transition-colors"
                >
                  [ edit ]
                </button>
                <button 
                  onClick={handleDelete}
                  className="text-[#555] hover:text-red-500 text-[10px] font-space tracking-widest uppercase transition-colors"
                >
                  [ delete ]
                </button>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
