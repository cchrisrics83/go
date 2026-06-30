import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Plus, Pencil, Trash2, X, Check, Upload, Snowflake, UtensilsCrossed, Soup, Camera, Lock, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { ALL_PLACES, getPlaceImage } from '@/constants/places';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;
const TOKEN_KEY = 'admin_token';

const getAuthHeaders = () => ({
  headers: { Authorization: `Bearer ${sessionStorage.getItem(TOKEN_KEY) || ''}` },
});

const CATEGORIES = ['Carpark Sheltered (Aircon)', 'Carpark Sheltered (No Aircon)', 'Carpark (No Shelter)', 'Walking Distance'];
const CRAVING_OPTIONS = [
  { value: 'aircon', label: 'Aircon', icon: Snowflake },
  { value: 'chinese', label: 'Chinese', icon: UtensilsCrossed },
  { value: 'hawker', label: 'Hawker', icon: Soup },
];

const resizeToBlob = (file) => new Promise((resolve) => {
  const canvas = document.createElement('canvas');
  const img = new Image();
  img.onload = () => {
    const ratio = Math.min(1, 1200 / img.width, 900 / img.height);
    canvas.width = Math.round(img.width * ratio);
    canvas.height = Math.round(img.height * ratio);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(resolve, 'image/jpeg', 0.85);
  };
  img.onerror = () => resolve(null);
  img.src = URL.createObjectURL(file);
});

async function uploadImage(file) {
  const blob = await resizeToBlob(file);
  if (!blob) throw new Error('Image processing failed');
  const formData = new FormData();
  formData.append('file', blob, file.name || 'image.jpg');
  const { data } = await axios.post(`${API}/admin/upload`, formData, getAuthHeaders());
  return data.url; // relative path like /api/files/...
}

// ---- Image Edit Modal (for ALL places) ----
function ImageEditModal({ place, onSave, onClose }) {
  const currentImg = getPlaceImage(place);
  const [preview, setPreview] = useState(currentImg);
  const [pendingUrl, setPendingUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setPreview(`${BACKEND_URL}${url}`);
      setPendingUrl(url);
    } catch {
      toast.error('Upload failed. Try again!');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!pendingUrl || saving) return;
    setSaving(true);
    try {
      await axios.put(`${API}/admin/places/${place.id}/image`, { imageUrl: pendingUrl }, getAuthHeaders());
      onSave(place.id, pendingUrl);
      toast.success(`${place.name} photo updated!`);
      onClose();
    } catch {
      toast.error('Failed to save image.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ scale: 0.9, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
        className="bg-white rounded-3xl w-full max-w-sm shadow-2xl" data-testid="image-edit-modal">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div>
            <h2 style={{ fontFamily: 'Fredoka, sans-serif' }} className="text-xl font-bold text-[#FF5722]">Edit Photo</h2>
            <p className="text-xs text-gray-400 mt-0.5">{place.name}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600" data-testid="image-edit-close"><X size={20} /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="w-full h-48 rounded-2xl overflow-hidden bg-gray-100">
            {preview
              ? <img src={preview} alt={place.name} className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-5xl">🍜</div>
            }
          </div>
          <label className="flex items-center gap-3 border-2 border-dashed border-gray-200 rounded-2xl p-4 cursor-pointer hover:border-[#FF5722] hover:bg-orange-50 transition-colors">
            <Upload size={18} className={uploading ? 'text-[#FF5722] animate-pulse' : 'text-gray-400'} />
            <span className="text-sm text-gray-500">{uploading ? 'Uploading...' : 'Choose new photo'}</span>
            <input type="file" accept="image/*" onChange={handleFile} disabled={uploading} className="hidden" data-testid="image-edit-upload" />
          </label>
        </div>
        <div className="flex gap-3 p-5 border-t border-gray-100">
          <button onClick={onClose} className="flex-1 border-2 border-gray-200 text-gray-600 rounded-2xl py-3 font-semibold text-sm hover:bg-gray-50">Cancel</button>
          <button onClick={handleSave} disabled={!pendingUrl || saving}
            className="flex-1 flex items-center justify-center gap-2 bg-[#FF5722] text-white rounded-2xl py-3 font-bold text-sm hover:bg-[#E64A19] disabled:opacity-40"
            data-testid="image-edit-save-btn">
            <Check size={16} />{saving ? 'Saving...' : 'Save Photo'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ---- Add / Edit Place Form ----
const defaultForm = { name: '', category: CATEGORIES[0], aircon: true, shelter: 'sheltered', cravings: ['aircon'], noCar: false, groupLargeOk: false, description: '', imageUrl: '' };

function PlaceForm({ place, onSave, onClose }) {
  const [form, setForm] = useState(place
    ? { name: place.name, category: place.category, aircon: place.aircon, shelter: place.shelter, cravings: place.cravings, noCar: place.noCar, groupLargeOk: place.groupLargeOk, description: place.description, imageUrl: place.imageUrl || '' }
    : defaultForm);
  const [preview, setPreview] = useState(
    place?.imageUrl ? (place.imageUrl.startsWith('/api/') ? `${BACKEND_URL}${place.imageUrl}` : place.imageUrl) : ''
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const toggle = (field) => setForm(f => ({ ...f, [field]: !f[field] }));
  const toggleCraving = (val) => setForm(f => ({ ...f, cravings: f.cravings.includes(val) ? f.cravings.filter(c => c !== val) : [...f.cravings, val] }));

  const handleImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setPreview(`${BACKEND_URL}${url}`);
      setForm(f => ({ ...f, imageUrl: url }));
    } catch {
      toast.error('Image upload failed. Try again!');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Place name is required!'); return; }
    if (form.cravings.length === 0) { toast.error('Select at least one craving type!'); return; }
    setSaving(true);
    try {
      if (place?.id) {
        await axios.put(`${API}/admin/places/${place.id}`, form, getAuthHeaders());
        toast.success('Place updated!');
      } else {
        await axios.post(`${API}/admin/places`, form, getAuthHeaders());
        toast.success('New place added!');
      }
      onSave();
    } catch {
      toast.error('Failed to save. Try again!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
        className="bg-white rounded-3xl w-full max-w-lg shadow-2xl max-h-[90vh] flex flex-col" data-testid="place-form-modal">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 style={{ fontFamily: 'Fredoka, sans-serif' }} className="text-2xl font-bold text-[#FF5722]">
            {place ? 'Edit Place' : 'Add New Place'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <div className="p-5 space-y-4 overflow-y-auto">
          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-gray-500 block mb-1">Place Name *</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Maxwell Food Centre"
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:border-[#FF5722] outline-none transition-colors"
              data-testid="form-name" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-gray-500 block mb-1">Category</label>
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:border-[#FF5722] outline-none bg-white" data-testid="form-category">
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-gray-500 block mb-1">Description</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="What's special about this place?"
              rows={2} className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:border-[#FF5722] outline-none resize-none transition-colors" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-gray-500 block mb-2">Craving Types *</label>
            <div className="flex flex-wrap gap-2">
              {CRAVING_OPTIONS.map(({ value, label, icon: Icon }) => (
                <button key={value} type="button" onClick={() => toggleCraving(value)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 text-xs font-semibold transition-all ${form.cravings.includes(value) ? 'bg-[#FFC107] border-amber-300 text-black' : 'bg-white border-gray-200 text-gray-600'}`}>
                  <Icon size={13} />{label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { field: 'aircon', label: 'Has Aircon' },
              { field: 'noCar', label: 'Walkable (No Car)' },
              { field: 'groupLargeOk', label: 'Group > 6 OK' },
            ].map(({ field, label }) => (
              <button key={field} type="button" onClick={() => toggle(field)}
                className={`flex items-center justify-between px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${form[field] ? 'bg-green-50 border-green-300 text-green-700' : 'bg-gray-50 border-gray-200 text-gray-500'}`}>
                <span>{label}</span>
                <div className={`w-10 h-5 rounded-full transition-colors ${form[field] ? 'bg-green-400' : 'bg-gray-300'}`}>
                  <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${form[field] ? 'translate-x-5' : 'translate-x-0'}`} />
                </div>
              </button>
            ))}
            <div>
              <label className="text-xs font-semibold uppercase tracking-widest text-gray-500 block mb-1">Shelter</label>
              <select value={form.shelter} onChange={e => setForm(f => ({ ...f, shelter: e.target.value }))}
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:border-[#FF5722] outline-none bg-white">
                <option value="sheltered">Sheltered</option>
                <option value="none">Not Sheltered</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-gray-500 block mb-2">Place Image</label>
            <label className="flex items-center gap-2 border-2 border-dashed border-gray-300 rounded-xl p-4 cursor-pointer hover:border-[#FF5722] hover:bg-orange-50 transition-colors" data-testid="form-image-upload">
              <Upload size={18} className={uploading ? 'text-[#FF5722] animate-pulse' : 'text-gray-400'} />
              <span className="text-sm text-gray-500">{uploading ? 'Uploading...' : 'Click to upload image (auto-resized)'}</span>
              <input type="file" accept="image/*" onChange={handleImage} disabled={uploading} className="hidden" />
            </label>
            {preview && (
              <div className="mt-2 relative w-full h-32 rounded-xl overflow-hidden">
                <img src={preview} alt="preview" className="w-full h-full object-cover" />
                <button onClick={() => { setPreview(''); setForm(f => ({ ...f, imageUrl: '' })); }}
                  className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 hover:bg-black/70">
                  <X size={12} />
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-3 p-5 border-t border-gray-100">
          <button onClick={onClose} className="flex-1 border-2 border-gray-200 text-gray-600 rounded-2xl py-3 font-semibold text-sm hover:bg-gray-50">Cancel</button>
          <button onClick={handleSave} disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 bg-[#FF5722] text-white rounded-2xl py-3 font-bold text-sm hover:bg-[#E64A19] disabled:opacity-60"
            data-testid="form-save-btn">
            <Check size={16} />{saving ? 'Saving...' : 'Save Place'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ---- Main Admin Panel ----
export default function AdminPanel() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => !!sessionStorage.getItem(TOKEN_KEY)
  );
  const [loginPwd, setLoginPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [logging, setLogging] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLogging(true);
    setLoginError('');
    try {
      const { data } = await axios.post(`${API}/admin/auth`, { password: loginPwd });
      sessionStorage.setItem(TOKEN_KEY, data.token);
      setIsAuthenticated(true);
    } catch {
      setLoginError('Incorrect password. Try again.');
    } finally {
      setLogging(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    setIsAuthenticated(false);
    setLoginPwd('');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: '#FFF9F0' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-8 shadow-xl w-full max-w-sm" data-testid="admin-login-modal">
          <div className="text-center mb-7">
            <div className="w-14 h-14 rounded-2xl bg-orange-50 flex items-center justify-center mx-auto mb-4">
              <Lock size={26} className="text-[#FF5722]" />
            </div>
            <h1 style={{ fontFamily: 'Fredoka, sans-serif' }} className="text-3xl font-bold text-[#FF5722]">Admin Panel</h1>
            <p className="text-gray-500 text-sm mt-1.5">Enter password to manage places</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                value={loginPwd}
                onChange={e => { setLoginPwd(e.target.value); setLoginError(''); }}
                placeholder="Password"
                autoFocus
                className="w-full border-2 border-gray-200 rounded-2xl px-4 py-3 pr-11 text-sm focus:border-[#FF5722] outline-none transition-colors"
                data-testid="admin-password-input"
              />
              <button type="button" onClick={() => setShowPwd(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {loginError && (
              <p className="text-red-500 text-xs font-semibold" data-testid="admin-login-error">{loginError}</p>
            )}
            <button type="submit" disabled={!loginPwd || logging}
              className="w-full bg-[#FF5722] text-white rounded-2xl py-3 font-bold text-sm hover:bg-[#E64A19] disabled:opacity-40 transition-colors"
              data-testid="admin-login-btn">
              {logging ? 'Logging in...' : 'Login'}
            </button>
            <div className="text-center">
              <Link to="/" className="text-xs text-gray-400 hover:text-gray-600 underline underline-offset-2">
                Back to Makan Makan
              </Link>
            </div>
          </form>
        </motion.div>
      </div>
    );
  }

  return <AdminPanelContent onLogout={handleLogout} />;
}

// ---- Admin Panel Content (authenticated) ----
function AdminPanelContent({ onLogout }) {
  const [customPlaces, setCustomPlaces] = useState([]);
  const [imageOverrides, setImageOverrides] = useState({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPlace, setEditingPlace] = useState(null);
  const [imageEditPlace, setImageEditPlace] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchPlaces = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API}/places`);
      setCustomPlaces(data.custom_places || []);
      setImageOverrides(data.image_overrides || {});
    } catch { toast.error('Failed to load places'); }
    finally { setLoading(false); }
  }, []);

  const handle401 = (err) => {
    if (err?.response?.status === 401) {
      sessionStorage.removeItem(TOKEN_KEY);
      onLogout();
      toast.error('Session expired. Please log in again.');
    }
  };
  useEffect(() => { fetchPlaces(); }, [fetchPlaces]);

  // Build unified list: static places (with overrides) + custom places
  const allAdminPlaces = useMemo(() => {
    const staticPlaces = ALL_PLACES.map(p => ({
      ...p,
      ...(imageOverrides[p.id] ? { imageUrl: imageOverrides[p.id] } : {}),
      isCustom: false,
    }));
    const custom = customPlaces.map(p => ({ ...p, isCustom: true }));
    return [...staticPlaces, ...custom];
  }, [customPlaces, imageOverrides]);

  const handleDelete = async (placeId) => {
    if (!window.confirm('Delete this place? This cannot be undone.')) return;
    setDeletingId(placeId);
    try {
      await axios.delete(`${API}/admin/places/${placeId}`, getAuthHeaders());
      toast.success('Place removed!');
      fetchPlaces();
    } catch (err) { handle401(err); toast.error('Failed to delete.'); }
    finally { setDeletingId(null); }
  };

  const handleFormSave = () => { setShowForm(false); setEditingPlace(null); fetchPlaces(); };

  const handleImageSaved = (placeId, newImageUrl) => {
    const isCustom = customPlaces.some(p => p.id === placeId);
    if (isCustom) {
      setCustomPlaces(prev => prev.map(p => p.id === placeId ? { ...p, imageUrl: newImageUrl } : p));
    } else {
      setImageOverrides(prev => ({ ...prev, [placeId]: newImageUrl }));
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FFF9F0', fontFamily: 'Figtree, sans-serif' }}>
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 py-4">
        <div className="max-w-5xl mx-auto flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 text-[#FF5722] font-semibold hover:opacity-80 transition-opacity" data-testid="admin-back-btn">
            <ArrowLeft size={18} />
            <span className="text-sm">Back to Makan Makan</span>
          </Link>
          <div className="flex-1">
            <h1 style={{ fontFamily: 'Fredoka, sans-serif' }} className="text-2xl font-bold text-[#FF5722]">Admin Panel</h1>
          </div>
          <button onClick={() => { setEditingPlace(null); setShowForm(true); }}
            className="flex items-center gap-2 bg-[#FF5722] text-white rounded-2xl px-4 py-2.5 font-bold text-sm hover:bg-[#E64A19] transition-colors"
            data-testid="add-place-btn">
            <Plus size={16} /> Add New Place
          </button>
          <button onClick={onLogout}
            className="text-xs text-gray-400 hover:text-gray-600 border border-gray-200 rounded-xl px-3 py-2 transition-colors"
            data-testid="admin-logout-btn">
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Stats */}
        <div className="bg-white rounded-2xl px-5 py-4 mb-6 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-6 flex-wrap">
            <div className="text-center">
              <p className="text-2xl font-bold text-[#FF5722]" style={{ fontFamily: 'Fredoka, sans-serif' }}>{ALL_PLACES.length}</p>
              <p className="text-xs text-gray-500">Built-in places</p>
            </div>
            <div className="text-gray-300 text-2xl">+</div>
            <div className="text-center">
              <p className="text-2xl font-bold text-[#4CAF50]" style={{ fontFamily: 'Fredoka, sans-serif' }}>{customPlaces.length}</p>
              <p className="text-xs text-gray-500">Custom places</p>
            </div>
            <div className="text-gray-300 text-2xl">=</div>
            <div className="text-center">
              <p className="text-2xl font-bold text-[#1A1A1A]" style={{ fontFamily: 'Fredoka, sans-serif' }}>{ALL_PLACES.length + customPlaces.length}</p>
              <p className="text-xs text-gray-500">Total in spin</p>
            </div>
            <div className="ml-auto text-xs text-gray-400 bg-orange-50 border border-orange-100 rounded-xl px-3 py-2">
              <Camera size={12} className="inline mr-1" />
              Tap any photo to change it
            </div>
          </div>
        </div>

        {/* All Places Grid */}
        <div className="flex items-center justify-between mb-4">
          <h2 style={{ fontFamily: 'Fredoka, sans-serif' }} className="text-xl font-bold text-[#1A1A1A]">All Places</h2>
          <span className="text-xs text-gray-400 bg-gray-100 rounded-full px-3 py-1">{allAdminPlaces.length} places</span>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading places...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" data-testid="all-places-grid">
            {allAdminPlaces.map(place => (
              <div key={place.id}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                data-testid={`place-card-${place.id}`}>

                {/* Image with camera overlay */}
                <div
                  className="h-32 overflow-hidden bg-gray-100 relative group cursor-pointer"
                  onClick={() => setImageEditPlace(place)}
                  data-testid={`edit-image-${place.id}`}>
                  <img
                    src={getPlaceImage(place)}
                    alt={place.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    onError={e => { e.target.style.display = 'none'; }}
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/45 transition-all duration-200 flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 rounded-full p-2.5 shadow-lg">
                      <Camera size={18} className="text-[#FF5722]" />
                    </div>
                  </div>
                </div>

                {/* Info */}
                <div className="p-3">
                  <div className="flex items-start justify-between gap-1 mb-1">
                    <h3 className="font-bold text-gray-800 text-sm leading-tight truncate flex-1">{place.name}</h3>
                    {!place.isCustom && (
                      <span className="flex-shrink-0 text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-md font-medium">Built-in</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mb-2 truncate">{place.category}</p>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    {place.aircon && <span className="bg-blue-50 text-blue-600 text-xs px-1.5 py-0.5 rounded-full font-medium">Aircon</span>}
                    {place.noCar && <span className="bg-green-50 text-green-600 text-xs px-1.5 py-0.5 rounded-full font-medium">Walk</span>}
                  </div>

                  {/* Actions: edit/delete for custom only */}
                  {place.isCustom && (
                    <div className="flex gap-2">
                      <button onClick={() => { setEditingPlace(place); setShowForm(true); }}
                        className="flex-1 flex items-center justify-center gap-1 border-2 border-gray-200 text-gray-600 rounded-xl py-1.5 text-xs font-semibold hover:bg-gray-50"
                        data-testid={`edit-place-${place.id}`}>
                        <Pencil size={11} /> Edit
                      </button>
                      <button onClick={() => handleDelete(place.id)} disabled={deletingId === place.id}
                        className="flex items-center justify-center border-2 border-red-100 text-red-500 rounded-xl px-3 py-1.5 text-xs font-semibold hover:bg-red-50 disabled:opacity-50"
                        data-testid={`delete-place-${place.id}`}>
                        {deletingId === place.id ? '...' : <Trash2 size={11} />}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && <PlaceForm place={editingPlace} onSave={handleFormSave} onClose={() => { setShowForm(false); setEditingPlace(null); }} />}
        {imageEditPlace && <ImageEditModal place={imageEditPlace} onSave={handleImageSaved} onClose={() => setImageEditPlace(null)} />}
      </AnimatePresence>
    </div>
  );
}
