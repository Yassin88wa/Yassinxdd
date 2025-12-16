import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { CMSContent } from '../types';
import { DEFAULT_CMS_CONTENT } from '../constants';
import { Modal } from '../components/Modal';
import { api } from '../services/api';

interface ContentContextType {
  content: CMSContent;
  isEditing: boolean;
  toggleEditing: () => void;
  enableEditing: () => void; // Added for Admin Hub
  updateContent: (path: string, value: any) => void;
  addFaction: () => void;
  removeFaction: (id: string) => void;
  updateFaction: (id: string, field: string, value: any) => void;
  addFeature: () => void;
  removeFeature: (id: string) => void;
  updateFeature: (id: string, field: string, value: any) => void;
  addCreator: () => void;
  removeCreator: (id: string) => void;
  updateCreator: (id: string, field: string, value: any) => void;
  moveNavLink: (id: string, direction: 'up' | 'down') => void;
  saveChanges: () => void;
  cancelChanges: () => void;
}

const ContentContext = createContext<ContentContextType | undefined>(undefined);

export const ContentProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<CMSContent>(DEFAULT_CMS_CONTENT);
  const [isEditing, setIsEditing] = useState(false);
  const [originalContent, setOriginalContent] = useState<CMSContent>(DEFAULT_CMS_CONTENT);

  // Load content from API on mount
  useEffect(() => {
      const loadContent = async () => {
          try {
            const apiContent = await api.content.get();
            if (apiContent && typeof apiContent === 'object') {
                const merged = { ...DEFAULT_CMS_CONTENT, ...apiContent };
                // Ensure array structures exist
                if (!merged.features) merged.features = DEFAULT_CMS_CONTENT.features;
                if (!merged.factions) merged.factions = DEFAULT_CMS_CONTENT.factions;
                if (!merged.contentCreators) merged.contentCreators = DEFAULT_CMS_CONTENT.contentCreators;
                setContent(merged);
            }
          } catch (e) {
            console.error("Failed to load content from API", e);
          }
      };
      loadContent();
  }, []);

  const toggleEditing = () => {
      if (!isEditing) {
          setOriginalContent(JSON.parse(JSON.stringify(content)));
      }
      setIsEditing(!isEditing);
  };

  const enableEditing = () => {
      if (!isEditing) {
          setOriginalContent(JSON.parse(JSON.stringify(content)));
          setIsEditing(true);
      }
  };

  const updateContent = (path: string, value: any) => {
      setContent(prev => {
          const newContent = JSON.parse(JSON.stringify(prev));
          const parts = path.split('.');
          let current = newContent;
          for (let i = 0; i < parts.length - 1; i++) {
              current = current[parts[i]];
          }
          current[parts[parts.length - 1]] = value;
          return newContent;
      });
  };

  const moveNavLink = (id: string, direction: 'up' | 'down') => {
      setContent(prev => {
          const index = prev.navLinks.findIndex(l => l.id === id);
          if (index === -1) return prev;
          
          const newLinks = [...prev.navLinks];
          if (direction === 'up' && index > 0) {
              [newLinks[index], newLinks[index - 1]] = [newLinks[index - 1], newLinks[index]];
          } else if (direction === 'down' && index < newLinks.length - 1) {
              [newLinks[index], newLinks[index + 1]] = [newLinks[index + 1], newLinks[index]];
          }
          return { ...prev, navLinks: newLinks };
      });
  };

  const addFaction = () => {
      const newFaction = {
          id: `faction-${Date.now()}`,
          title: 'New Faction',
          subtitle: 'Category',
          description: 'Description here...',
          image: 'https://images.unsplash.com/photo-1605806616949-1e87b487bc2a?q=80&w=1000',
          color: 'blue',
          icon: 'Shield',
          statusText: 'Status: Recruiting',
          statusValue: 'ID: 001'
      };
      setContent(prev => ({ ...prev, factions: [...prev.factions, newFaction] }));
  };

  const removeFaction = (id: string) => {
      setContent(prev => ({ ...prev, factions: prev.factions.filter(f => f.id !== id) }));
  };

  const updateFaction = (id: string, field: string, value: any) => {
      setContent(prev => ({
          ...prev,
          factions: prev.factions.map(f => f.id === id ? { ...f, [field]: value } : f)
      }));
  };

  const addFeature = () => {
      const newFeature = {
          id: `feature-${Date.now()}`,
          title: 'NEW SYSTEM',
          subtitle: 'STATUS: ACTIVE',
          description: 'Description of the new system capability.',
          icon: 'Zap',
          color: 'blue'
      };
      setContent(prev => ({ ...prev, features: [...prev.features, newFeature] }));
  };

  const removeFeature = (id: string) => {
      setContent(prev => ({ ...prev, features: prev.features.filter(f => f.id !== id) }));
  };

  const updateFeature = (id: string, field: string, value: any) => {
      setContent(prev => ({
          ...prev,
          features: prev.features.map(f => f.id === id ? { ...f, [field]: value } : f)
      }));
  };

  const addCreator = () => {
      const newCreator = {
          id: `creator-${Date.now()}`,
          name: 'New Creator',
          platform: 'youtube',
          image: 'https://via.placeholder.com/150',
          url: 'https://youtube.com',
          followers: '100K'
      } as const;
      setContent(prev => ({ ...prev, contentCreators: [...prev.contentCreators, newCreator] }));
  };

  const removeCreator = (id: string) => {
      setContent(prev => ({ ...prev, contentCreators: prev.contentCreators.filter(c => c.id !== id) }));
  };

  const updateCreator = (id: string, field: string, value: any) => {
      setContent(prev => ({
          ...prev,
          contentCreators: prev.contentCreators.map(c => c.id === id ? { ...c, [field]: value } : c)
      }));
  };

  const saveChanges = async () => {
      try {
        await api.content.save(content);
        setIsEditing(false);
        window.dispatchEvent(new Event('contentUpdated'));
      } catch (error) {
          console.error("Failed to save content", error);
          alert("Failed to save changes to the database. Check console.");
      }
  };

  const cancelChanges = () => {
      setContent(originalContent);
      setIsEditing(false);
  };

  return (
    <ContentContext.Provider value={{ 
        content, 
        isEditing, 
        toggleEditing, 
        enableEditing,
        updateContent, 
        addFaction, 
        removeFaction, 
        updateFaction, 
        addFeature, 
        removeFeature, 
        updateFeature, 
        addCreator, 
        removeCreator, 
        updateCreator, 
        moveNavLink, 
        saveChanges, 
        cancelChanges 
    }}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = () => {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error('useContent must be used within a ContentProvider');
  }
  return context;
};

// ... EditableText component remains same ...
export const EditableText: React.FC<{
    path?: string;
    value?: string;
    default?: string;
    onChange?: (val: string) => void;
    className?: string;
    as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'div';
    multiline?: boolean;
    style?: React.CSSProperties;
    children?: React.ReactNode;
    dir?: 'rtl' | 'ltr';
}> = ({ path, value, default: defaultValue, onChange, className, as: Component = 'span', multiline, style, children, dir }) => {
    const { isEditing, content, updateContent } = useContent();
    const [showInput, setShowInput] = useState(false);
    
    let displayValue = "";
    if (value !== undefined) {
        displayValue = value;
    } else if (path) {
        const parts = path.split('.');
        let current: any = content;
        for (const part of parts) {
            current = current ? current[part] : undefined;
        }
        displayValue = current !== undefined ? current : (defaultValue || "");
    } else if (typeof children === 'string') {
        displayValue = children;
    }

    const [tempValue, setTempValue] = useState(displayValue);

    useEffect(() => {
        setTempValue(displayValue);
    }, [displayValue]);

    if (!isEditing) {
        return <Component className={className} style={style} dir={dir}>{displayValue || children}</Component>;
    }

    const handleSave = () => {
        if (onChange) {
            onChange(tempValue);
        } else if (path) {
            updateContent(path, tempValue);
        }
        setShowInput(false);
    };

    return (
        <>
            <Component 
                className={`${className} cursor-pointer border-2 border-dashed border-blue-500/50 hover:bg-blue-500/10 hover:border-blue-500 rounded p-1 transition-all relative`}
                onClick={(e: React.MouseEvent) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowInput(true);
                }}
                style={style}
                title="Click to edit text"
                dir={dir}
            >
                {displayValue || <span className="text-gray-500 italic">Empty Text</span>}
                <div className="absolute -top-3 -right-3 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-[10px] shadow-sm z-10 pointer-events-none">
                    ✎
                </div>
            </Component>

            <Modal isOpen={showInput} onClose={() => setShowInput(false)} title="EDIT CONTENT" size="sm" variant="terminal">
                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase">Current Value</label>
                        {multiline ? (
                            <textarea 
                                value={tempValue} 
                                onChange={e => setTempValue(e.target.value)}
                                className="w-full bg-[#1a1a1a] text-white p-3 rounded-lg border border-white/10 h-32"
                            />
                        ) : (
                            <input 
                                value={tempValue} 
                                onChange={e => setTempValue(e.target.value)}
                                className="w-full bg-[#1a1a1a] text-white p-3 rounded-lg border border-white/10"
                            />
                        )}
                    </div>
                    <div className="flex gap-2">
                        <button onClick={handleSave} className="flex-1 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-500">SAVE</button>
                        <button onClick={() => setShowInput(false)} className="flex-1 py-2 bg-white/10 text-white rounded font-bold hover:bg-white/20">CANCEL</button>
                    </div>
                </div>
            </Modal>
        </>
    );
};
