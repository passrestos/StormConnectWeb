import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import registerWeddingImg from '../../assets/register-wedding.png';
import './Auth.css';

// Critères de validation du mot de passe (alignés avec le backend)
const PASSWORD_RULES = [
  { id: 'length', label: 'Au moins 8 caractères', test: (p) => p && p.length >= 8 },
  { id: 'uppercase', label: 'Au moins une majuscule (A–Z)', test: (p) => /[A-Z]/.test(p || '') },
  { id: 'lowercase', label: 'Au moins une minuscule (a–z)', test: (p) => /[a-z]/.test(p || '') },
  { id: 'digit', label: 'Au moins un chiffre (0–9)', test: (p) => /[0-9]/.test(p || '') },
  { id: 'special', label: 'Au moins un caractère spécial (! @ # $ % & * …)', test: (p) => /[!@#$%&*()[\]{};:'",.<>?\\\/\-_+=`~]/.test(p || '') },
];

const isAtLeast18 = (dateStr) => {
  if (!dateStr) return false;
  const birth = new Date(dateStr);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) age--;
  return age >= 18;
};

const Register = () => {
  const [parentInvitationLink, setParentInvitationLink] = useState(null);
  const [formData, setFormData] = useState({
    gender: 'male',
    first_name: '',
    date_of_birth: '',
    marriage_intention: '',
    marital_status: '',
    has_children: '',
    alcohol: '',
    smoker: '',
    halal: '',
    phone: '',
    email: '',
    password: '',
    password_confirm: '',
    guardian_name: '',
    guardian_email: '',
    guardian_phone: '',
    guardian_relationship: 'parent',
    gdpr_consent: false,
  });

  const [loading, setLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [ageError, setAgeError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const isPasswordValid = (p) => PASSWORD_RULES.every((rule) => rule.test(p));

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (name === 'date_of_birth') setAgeError('');
    if (name === 'password_confirm') setConfirmError('');
    setSubmitError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setPasswordError('');
    setConfirmError('');
    setAgeError('');

    if (!isPasswordValid(formData.password)) {
      setPasswordError('Le mot de passe ne respecte pas tous les critères ci-dessous.');
      return;
    }
    if (formData.password !== formData.password_confirm) {
      setConfirmError('Le mot de passe et la confirmation ne correspondent pas.');
      return;
    }
    if (!isAtLeast18(formData.date_of_birth)) {
      setAgeError('Vous devez avoir au moins 18 ans pour vous inscrire.');
      return;
    }

    setLoading(true);

    const payload = {
      ...formData,
      last_name: '', // formulaire sans nom de famille
    };
    const result = await register(payload);

    if (result.success) {
      if (result.invitation_link) {
        setParentInvitationLink({ link: result.invitation_link, emailSent: result.invitation_email_sent });
      } else {
        navigate('/user/profile');
      }
    } else {
      setSubmitError(result.error || 'Erreur lors de l\'inscription');
      if (result.error && result.error.includes('confirmation')) setConfirmError(result.error);
    }

    setLoading(false);
  };

  const copyInvitationLink = () => {
    if (parentInvitationLink?.link) {
      navigator.clipboard.writeText(parentInvitationLink.link);
      setParentInvitationLink((prev) => (prev ? { ...prev, copied: true } : null));
    }
  };

  const goToProfile = () => {
    setParentInvitationLink(null);
    navigate('/user/profile');
  };

  if (parentInvitationLink) {
    return (
      <>
        <Navbar />
        <div className="auth-container">
          <div className="auth-card">
            <h2>Inscription réussie</h2>
            {parentInvitationLink.emailSent ? (
              <p>Un email d&apos;invitation a été envoyé au tuteur (<strong>{formData.guardian_email}</strong>) pour qu&apos;il crée son compte. Vous pouvez aussi lui transmettre le lien ci-dessous.</p>
            ) : (
              <p>L&apos;email n&apos;a pas pu être envoyé au tuteur (configuration email du serveur). <strong>Transmettez ce lien au tuteur</strong> pour qu&apos;il puisse créer son compte (valable 7 jours) :</p>
            )}
            <div className="form-group" style={{ marginTop: 16 }}>
              <label>Lien d&apos;invitation tuteur</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <input type="text" readOnly value={parentInvitationLink.link} style={{ flex: 1, minWidth: 200 }} />
                <button type="button" className="btn btn-primary" onClick={copyInvitationLink}>
                  {parentInvitationLink.copied ? 'Copié !' : 'Copier le lien'}
                </button>
              </div>
            </div>
            <button type="button" className="btn btn-primary btn-block" onClick={goToProfile}>
              Aller à mon profil
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="auth-container auth-container--register">
        <div className="auth-register-layout">
          <div className="auth-register-form">
            <div className="auth-register-brand">
              <div className="auth-register-brand-icon">⚡</div>
              <span className="auth-register-brand-text">Storm Connect</span>
            </div>
            <div className="auth-card auth-card--wide">
              <h2>Créez votre profil</h2>
          {submitError && <p className="error-message" style={{ marginBottom: 16 }}>{submitError}</p>}
          <form onSubmit={handleSubmit}>
            <h3>Informations personnelles</h3>

            <div className="form-group">
              <label>Genre *</label>
              <select name="gender" value={formData.gender} onChange={handleChange} required>
                <option value="male">Homme</option>
                <option value="female">Femme</option>
                <option value="other">Autre</option>
              </select>
            </div>

            <div className="form-group">
              <label>Prénom *</label>
              <input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Date de naissance *</label>
              <input
                type="date"
                name="date_of_birth"
                value={formData.date_of_birth}
                onChange={handleChange}
                required
                className={ageError ? 'input-error' : ''}
              />
              {ageError && <p className="error-message">{ageError}</p>}
            </div>

            <div className="form-group">
              <label>Intention en matière de mariage</label>
              <select name="marriage_intention" value={formData.marriage_intention} onChange={handleChange}>
                <option value="">Non renseigné</option>
                <option value="serious">Mariage sérieux</option>
                <option value="discover">Découvrir</option>
                <option value="friends_first">Amis d&apos;abord</option>
                <option value="not_sure">Pas encore sûr(e)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Statut marital</label>
              <select name="marital_status" value={formData.marital_status} onChange={handleChange}>
                <option value="">Non renseigné</option>
                <option value="single">Célibataire</option>
                <option value="divorced">Divorcé(e)</option>
                <option value="widowed">Veuf(ve)</option>
                <option value="separated">Séparé(e)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Enfants</label>
              <select name="has_children" value={formData.has_children} onChange={handleChange}>
                <option value="">Non renseigné</option>
                <option value="yes">Oui</option>
                <option value="no">Non</option>
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Boire de l&apos;alcool</label>
                <select name="alcohol" value={formData.alcohol} onChange={handleChange}>
                  <option value="">Non renseigné</option>
                  <option value="yes">Oui</option>
                  <option value="no">Non</option>
                </select>
              </div>
              <div className="form-group">
                <label>Fumeur</label>
                <select name="smoker" value={formData.smoker} onChange={handleChange}>
                  <option value="">Non renseigné</option>
                  <option value="yes">Oui</option>
                  <option value="no">Non</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Mange uniquement halal</label>
              <select name="halal" value={formData.halal} onChange={handleChange}>
                <option value="">Non renseigné</option>
                <option value="yes">Oui</option>
                <option value="no">Non</option>
              </select>
            </div>

            <div className="form-group">
              <label>Numéro de téléphone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <h3>Compte</h3>

            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Mot de passe *</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={(e) => {
                  handleChange(e);
                  setPasswordError('');
                }}
                required
                minLength={8}
                autoComplete="new-password"
                className={passwordError ? 'input-error' : ''}
              />
              <ul className="password-rules" aria-label="Critères du mot de passe">
                {PASSWORD_RULES.map((rule) => (
                  <li key={rule.id} className={rule.test(formData.password) ? 'valid' : ''}>
                    {rule.test(formData.password) ? '✓' : '○'} {rule.label}
                  </li>
                ))}
              </ul>
              {passwordError && <p className="error-message">{passwordError}</p>}
            </div>

            <div className="form-group">
              <label>Confirmer le mot de passe *</label>
              <input
                type="password"
                name="password_confirm"
                value={formData.password_confirm}
                onChange={handleChange}
                required
                minLength={8}
                autoComplete="new-password"
                className={confirmError ? 'input-error' : ''}
              />
              {confirmError && <p className="error-message">{confirmError}</p>}
            </div>

            <h3>Informations du tuteur (obligatoire)</h3>

            <div className="form-group">
              <label>Nom du tuteur *</label>
              <input
                type="text"
                name="guardian_name"
                value={formData.guardian_name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email du tuteur *</label>
              <input
                type="email"
                name="guardian_email"
                value={formData.guardian_email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Téléphone du tuteur</label>
              <input
                type="tel"
                name="guardian_phone"
                value={formData.guardian_phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Relation *</label>
              <select
                name="guardian_relationship"
                value={formData.guardian_relationship}
                onChange={handleChange}
                required
              >
                <option value="parent">Parent</option>
                <option value="sibling">Frère / Sœur</option>
                <option value="friend">Ami(e)</option>
                <option value="other">Autre</option>
              </select>
            </div>

            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  name="gdpr_consent"
                  checked={formData.gdpr_consent}
                  onChange={handleChange}
                  required
                />
                J&apos;accepte le traitement de mes données personnelles (RGPD) *
              </label>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'En cours...' : 'Continuer'}
            </button>
          </form>

              <p className="auth-link">
                Déjà un compte ? <Link to="/login">Se connecter</Link>
              </p>
            </div>
          </div>
          <div className="auth-register-image">
            <div className="register-panel-tag">
              <span className="register-panel-tag-dot" />
              Sérieux
            </div>
            <div className="register-panel-stars">
              <span>★</span><span>★</span><span>★</span><span>★</span><span>☆</span>
            </div>
            <img src={registerWeddingImg} alt="Couple marié" className="register-panel-img" />
            <p className="register-panel-title">Trouvez l'amour authentique :</p>
            <p className="register-panel-desc">
              Rejoignez une communauté de célibataires sérieux et établissez des liens durables.
            </p>
            <div className="register-panel-progress">
              <div className="register-panel-progress-bar" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Register;
