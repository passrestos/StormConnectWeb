import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import CountryCityAutocomplete from '../../components/CountryCityAutocomplete';
import {
  DRESS_OPTIONS,
  PERSONALITY_TRAITS,
  INTERESTS_BY_CATEGORY,
  FAITH_OPTIONS
} from '../../data/profileOptions';
import './Profile.css';

const UserProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    bio: '',
    city: '',
    country: '',
    countryCode: '',
    profession: '',
    education: '',
    religion: '',
    height_cm: '',
    smoker: '',
    halal: '',
    alcohol: '',
    personality: [],
    interests: [],
    ready_to_relocate_abroad: '',
    dress_style: '',
    faith: []
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get('/api/users/profile');
      const user = response.data.user;
      setProfile(user);
      setFormData({
        bio: user.bio || '',
        city: user.city || '',
        country: user.country || '',
        profession: user.profession || '',
        education: user.education || '',
        religion: user.religion || '',
        height_cm: user.height_cm || '',
        smoker: user.smoker === true ? 'yes' : user.smoker === false ? 'no' : '',
        halal: user.halal === true ? 'yes' : user.halal === false ? 'no' : '',
        alcohol: user.alcohol === true ? 'yes' : user.alcohol === false ? 'no' : '',
        personality: Array.isArray(user.personality) ? user.personality : (user.personality ? [user.personality] : []),
        interests: Array.isArray(user.interests) ? user.interests : (user.interests ? String(user.interests).split(',').map(s => s.trim()).filter(Boolean) : []),
        ready_to_relocate_abroad: user.ready_to_relocate_abroad === true ? 'yes' : user.ready_to_relocate_abroad === false ? 'no' : '',
        dress_style: user.dress_style || '',
        faith: Array.isArray(user.faith) ? user.faith : (user.faith ? [user.faith] : [])
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Erreur lors du chargement du profil');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleMultiSelect = (field, item, max) => {
    setFormData(prev => {
      const arr = prev[field] || [];
      const isSelected = arr.includes(item);
      if (isSelected) {
        return { ...prev, [field]: arr.filter(x => x !== item) };
      } else {
        if (arr.length < max) {
          return { ...prev, [field]: [...arr, item] };
        }
        return prev;
      }
    });
  };

  const handleSaveCompletion = async () => {
    setSaving(true);
    try {
      await axios.put('/api/users/profile', {
        bio: formData.bio,
        personality: formData.personality,
        interests: formData.interests,
        ready_to_relocate_abroad: formData.ready_to_relocate_abroad === 'yes' ? true : formData.ready_to_relocate_abroad === 'no' ? false : null,
        dress_style: formData.dress_style,
        faith: formData.faith
      });
      toast.success('Profil mis à jour avec succès');
      await fetchProfile();
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...formData,
      smoker: formData.smoker === 'yes' ? true : formData.smoker === 'no' ? false : null,
      halal: formData.halal === 'yes' ? true : formData.halal === 'no' ? false : null,
      alcohol: formData.alcohol === 'yes' ? true : formData.alcohol === 'no' ? false : null,
      ready_to_relocate_abroad: formData.ready_to_relocate_abroad === 'yes' ? true : formData.ready_to_relocate_abroad === 'no' ? false : null,
      personality: formData.personality,
      interests: formData.interests,
      faith: formData.faith
    };

    try {
      await axios.put('/api/users/profile', payload);
      toast.success('Profil mis à jour avec succès');
      fetchProfile();
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append(type === 'picture' ? 'picture' : 'photos', file);

    try {
      if (type === 'picture') {
        await axios.post('/api/users/profile/picture', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Photo de profil mise à jour');
      } else {
        await axios.post('/api/users/photos', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Photo ajoutée');
      }
      fetchProfile();
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('Erreur lors du téléchargement');
    }
  };

  const handleIdUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('id_document', file);

    try {
      await axios.post('/api/users/verification/id', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Pièce d\'identité téléchargée, en attente de vérification');
      fetchProfile();
    } catch (error) {
      console.error('Error uploading ID:', error);
      toast.error('Erreur lors du téléchargement');
    }
  };

  const calculateProfileCompletion = () => {
    if (!profile) return { percentage: 0, missingFields: [] };

    const fields = [
      { key: 'profile_picture_url', label: 'Photo de profil', value: profile.profile_picture_url },
      { key: 'bio', label: 'Bio', value: profile.bio },
      { key: 'city', label: 'Ville', value: profile.city },
      { key: 'country', label: 'Pays', value: profile.country },
      { key: 'profession', label: 'Profession', value: profile.profession },
      { key: 'education', label: 'Éducation', value: profile.education },
      { key: 'religion', label: 'Religion', value: profile.religion },
      { key: 'height_cm', label: 'Taille', value: profile.height_cm },
      { key: 'smoker', label: 'Fumeur', value: profile.smoker !== null && profile.smoker !== undefined },
      { key: 'halal', label: 'Viande halal', value: profile.halal !== null && profile.halal !== undefined },
      { key: 'alcohol', label: 'Alcool', value: profile.alcohol !== null && profile.alcohol !== undefined },
      { key: 'photos', label: 'Photos supplémentaires', value: profile.photos && profile.photos.length > 0 },
      { key: 'personality', label: 'Personnalité', value: (Array.isArray(profile.personality) ? profile.personality.length : profile.personality) ? profile.personality : null },
      { key: 'interests', label: 'Centres d\'intérêt', value: (Array.isArray(profile.interests) ? profile.interests.length : profile.interests) ? profile.interests : null },
      { key: 'ready_to_relocate_abroad', label: 'Prêt à déménager à l\'étranger', value: profile.ready_to_relocate_abroad !== null && profile.ready_to_relocate_abroad !== undefined },
      { key: 'dress_style', label: 'Style vestimentaire', value: profile.dress_style },
      { key: 'faith', label: 'Foi', value: (Array.isArray(profile.faith) ? profile.faith.length : profile.faith) ? profile.faith : null }
    ];

    const isFilled = (value) => {
      if (value === null || value === undefined) return false;
      if (Array.isArray(value)) return value.length > 0;
      if (typeof value === 'string' && value.trim() === '') return false;
      if (typeof value === 'number' && value === 0) return false;
      return true;
    };

    const completedFields = fields.filter(field => isFilled(field.value));

    const missingFields = fields
      .filter(field => !isFilled(field.value))
      .map(field => field.label);

    const percentage = Math.round((completedFields.length / fields.length) * 100);

    return { percentage, missingFields };
  };

  if (loading) {
    return (
      <>
        <div className="container">
          <div className="loading">
            <div className="spinner" />
            <p>Chargement du profil...</p>
          </div>
        </div>
      </>
    );
  }

  const profileCompletion = calculateProfileCompletion();

  return (
    <>
      <div className="profile-page">
        <div className="container">
          <h1>Mon Profil</h1>
        
        {/* Section Complétez votre profil */}
        <div className="card profile-completion-card">
          <h2>Complétez votre profil pour plus de visibilité</h2>
          <div className="profile-completion-content">
            <div className="profile-completion-header">
              <span className="completion-percentage">{profileCompletion.percentage}%</span>
              <p className="completion-text">de votre profil est complété</p>
            </div>
            <div className="progress-bar-container">
              <div 
                className="progress-bar" 
                style={{ width: `${profileCompletion.percentage}%` }}
              ></div>
            </div>
            {profileCompletion.missingFields.length > 0 && (
              <div className="missing-fields">
                <p className="missing-fields-title">Éléments à compléter :</p>
                <ul className="missing-fields-list">
                  {profileCompletion.missingFields.map((field, index) => (
                    <li key={index}>{field}</li>
                  ))}
                </ul>
              </div>
            )}
            {profileCompletion.percentage === 100 && (
              <div className="profile-complete-message">
                <span className="complete-icon">✅</span>
                <p>Félicitations ! Votre profil est complet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Section Biographie */}
        <div className="card completion-section">
          <h2 className="completion-section-title">Biographie</h2>
          <p className="completion-section-subtitle">Parle-nous de toi, de tes loisirs et de tes projets futurs !</p>
          <textarea
            className="completion-bio-input"
            value={formData.bio}
            onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
            placeholder="Parle-nous de toi, de tes loisirs et de tes projets futurs !"
            rows={5}
          />
        </div>

        {/* Section Personnalité */}
        <div className="card completion-section">
          <h2 className="completion-section-title">Comment décrirais-tu ta personnalité ?</h2>
          <p className="completion-section-subtitle">Sélectionnez jusqu'à 5 traits de personnalité pour mettre en valeur votre personnalité !</p>
          <div className="completion-tags-grid">
            {PERSONALITY_TRAITS.map((trait) => (
              <button
                key={trait}
                type="button"
                className={`completion-tag ${formData.personality.includes(trait) ? 'selected' : ''}`}
                onClick={() => toggleMultiSelect('personality', trait, 5)}
              >
                {trait}
              </button>
            ))}
          </div>
          {formData.personality.length > 0 && (
            <p className="completion-selected-count">{formData.personality.length} sélectionné(s)</p>
          )}
        </div>

        {/* Section Centres d'intérêt */}
        <div className="card completion-section">
          <h2 className="completion-section-title">Quels sont tes centres d'intérêt ?</h2>
          <p className="completion-section-subtitle">Sélectionnez jusqu'à 15 centres d'intérêt pour faire ressortir votre profil !</p>
          {Object.entries(INTERESTS_BY_CATEGORY).map(([category, items]) => (
            <div key={category} className="completion-category">
              <h4 className="completion-category-title">{category}</h4>
              <div className="completion-tags-grid">
                {items.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`completion-tag ${formData.interests.includes(item) ? 'selected' : ''}`}
                    onClick={() => toggleMultiSelect('interests', item, 15)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {formData.interests.length > 0 && (
            <p className="completion-selected-count">{formData.interests.length} sélectionné(s)</p>
          )}
        </div>

        {/* Section Prêt à déménager */}
        <div className="card completion-section">
          <h2 className="completion-section-title">Es-tu prêt(e) à déménager à l'étranger pour te marier ?</h2>
          <div className="completion-binary-options">
            <button
              type="button"
              className={`completion-binary-option ${formData.ready_to_relocate_abroad === 'yes' ? 'selected' : ''}`}
              onClick={() => setFormData(prev => ({ ...prev, ready_to_relocate_abroad: 'yes' }))}
            >
              Oui
            </button>
            <button
              type="button"
              className={`completion-binary-option ${formData.ready_to_relocate_abroad === 'no' ? 'selected' : ''}`}
              onClick={() => setFormData(prev => ({ ...prev, ready_to_relocate_abroad: 'no' }))}
            >
              Non
            </button>
          </div>
        </div>

        {/* Section Comment t'habilles-tu */}
        <div className="card completion-section">
          <h2 className="completion-section-title">Comment t'habilles-tu ?</h2>
          <div className="completion-dress-options">
            {DRESS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`completion-dress-option ${formData.dress_style === opt.value ? 'selected' : ''} ${opt.highlight ? 'highlight' : ''}`}
                onClick={() => setFormData(prev => ({ ...prev, dress_style: opt.value }))}
              >
                <span>{opt.label}</span>
                {formData.dress_style === opt.value && <span className="completion-dress-check">✓</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Section Foi */}
        <div className="card completion-section">
          <h2 className="completion-section-title">Foi</h2>
          <p className="completion-section-subtitle">Choisissez jusqu'à 8 pour décrire ce qui compte le plus dans votre pratique islamique.</p>
          <div className="completion-tags-grid">
            {FAITH_OPTIONS.map((item) => (
              <button
                key={item}
                type="button"
                className={`completion-tag ${formData.faith.includes(item) ? 'selected' : ''}`}
                onClick={() => toggleMultiSelect('faith', item, 8)}
              >
                {item}
              </button>
            ))}
          </div>
          {formData.faith.length > 0 && (
            <p className="completion-selected-count">{formData.faith.length} sélectionné(s)</p>
          )}
        </div>

        {/* Bouton Enregistrer */}
        <div className="card">
          <button 
            type="button" 
            className="completion-save-btn" 
            onClick={handleSaveCompletion}
            disabled={saving}
          >
            {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
          </button>
        </div>

        <div className="card">
          <h2>Informations personnelles</h2>
          <p><strong>Nom:</strong> {profile.first_name} {profile.last_name}</p>
          <p><strong>Email:</strong> {profile.email}</p>
          <p><strong>Genre:</strong> {profile.gender === 'male' ? 'Homme' : profile.gender === 'female' ? 'Femme' : 'Autre'}</p>
          <p><strong>Statut de vérification:</strong> 
            {profile.id_verification_status === 'verified' ? ' ✅ Vérifié' : 
             profile.id_verification_status === 'rejected' ? ' ❌ Rejeté' : 
             ' ⏳ En attente'}
          </p>
        </div>

        <div className="card">
          <h2>Photo de profil</h2>
          {profile.profile_picture_url && (
            <img src={profile.profile_picture_url} alt="Profil" style={{ width: '150px', height: '150px', borderRadius: '50%', objectFit: 'cover', marginBottom: '15px' }} />
          )}
          <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'picture')} />
        </div>

        <div className="card">
          <h2>Photos supplémentaires</h2>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '15px' }}>
            {profile.photos && profile.photos.map((photo, index) => (
              <img key={index} src={photo} alt={`Photo ${index + 1}`} style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '5px' }} />
            ))}
          </div>
          <input type="file" accept="image/*" multiple onChange={(e) => handleFileUpload(e, 'photos')} />
        </div>

        <div className="card">
          <h2>Modifier mon profil</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Pays et ville</label>
              <CountryCityAutocomplete
                value={{ country: formData.country, countryCode: formData.countryCode || '', city: formData.city }}
                onChange={({ country, countryCode, city }) => setFormData((prev) => ({ ...prev, country, countryCode: countryCode || '', city }))}
                countryLabel="Pays"
                cityLabel="Ville"
              />
            </div>

            <div className="form-group">
              <label>Profession</label>
              <input
                type="text"
                name="profession"
                value={formData.profession}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Éducation</label>
              <input
                type="text"
                name="education"
                value={formData.education}
                onChange={handleChange}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Religion</label>
                <input
                  type="text"
                  name="religion"
                  value={formData.religion}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Taille (cm)</label>
                <input
                  type="number"
                  name="height_cm"
                  value={formData.height_cm}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Fumeur</label>
                <select name="smoker" value={formData.smoker} onChange={handleChange}>
                  <option value="">Non renseigné</option>
                  <option value="yes">Oui</option>
                  <option value="no">Non</option>
                </select>
              </div>
              <div className="form-group">
                <label>Viande halal</label>
                <select name="halal" value={formData.halal} onChange={handleChange}>
                  <option value="">Non renseigné</option>
                  <option value="yes">Oui</option>
                  <option value="no">Non</option>
                </select>
              </div>
              <div className="form-group">
                <label>Boit de l'alcool</label>
                <select name="alcohol" value={formData.alcohol} onChange={handleChange}>
                  <option value="">Non renseigné</option>
                  <option value="yes">Oui</option>
                  <option value="no">Non</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </form>
        </div>

        <div className="card">
          <h2>Vérification d'identité (optionnel)</h2>
          <p>Téléchargez une pièce d'identité pour augmenter votre crédibilité</p>
          <input type="file" accept="image/*,.pdf" onChange={handleIdUpload} />
        </div>
        </div>
      </div>
    </>
  );
};

export default UserProfile;
