import React, { useState } from 'react';
import {
  DRESS_OPTIONS,
  PERSONALITY_TRAITS,
  INTERESTS_BY_CATEGORY,
  FAITH_OPTIONS,
  COMPLETION_STEPS
} from '../data/profileOptions';
import './ProfileCompletionStepper.css';

const ProfileCompletionStepper = ({ profile, completionData, onSave, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const normalizeRelocate = (v) => {
    if (v === true || v === 'yes') return true;
    if (v === false || v === 'no') return false;
    return undefined;
  };
  const [localData, setLocalData] = useState({
    bio: completionData.bio || '',
    personality: Array.isArray(completionData.personality) ? [...completionData.personality] : (completionData.personality ? [completionData.personality] : []),
    interests: Array.isArray(completionData.interests) ? [...completionData.interests] : (completionData.interests ? String(completionData.interests).split(',').map(s => s.trim()).filter(Boolean) : []),
    ready_to_relocate_abroad: normalizeRelocate(completionData.ready_to_relocate_abroad),
    dress_style: completionData.dress_style || '',
    faith: Array.isArray(completionData.faith) ? [...completionData.faith] : (completionData.faith ? [completionData.faith] : [])
  });
  const totalSteps = COMPLETION_STEPS.length;
  const step = COMPLETION_STEPS[currentStep];

  const toggleMulti = (key, item, max) => {
    setLocalData(prev => {
      const arr = prev[key] || [];
      const next = arr.includes(item) ? arr.filter(x => x !== item) : arr.length < max ? [...arr, item] : arr;
      return { ...prev, [key]: next };
    });
  };

  const selectDress = (value) => {
    setLocalData(prev => ({ ...prev, dress_style: value }));
  };

  const selectRelocate = (value) => {
    setLocalData(prev => ({ ...prev, ready_to_relocate_abroad: value }));
  };

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onSave(localData);
      onClose();
    }
  };

  const handleIgnore = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onSave(localData);
      onClose();
    }
  };

  const renderStepContent = () => {
    switch (step.id) {
      case 'bio':
        return (
          <div className="completion-step-bio">
            <textarea
              className="completion-bio-input"
              value={localData.bio}
              onChange={(e) => setLocalData(prev => ({ ...prev, bio: e.target.value }))}
              placeholder="Parle-nous de toi, de tes loisirs et de tes projets futurs !"
              rows={5}
            />
            <button type="button" className="completion-btn-primary" onClick={handleNext}>
              Ajouter une bio
            </button>
          </div>
        );
      case 'personality':
        return (
          <div className="completion-step-tags">
            {step.instruction && <p className="completion-instruction">{step.instruction}</p>}
            <div className="completion-tags-grid">
              {PERSONALITY_TRAITS.map((trait) => (
                <button
                  key={trait}
                  type="button"
                  className={`completion-tag ${localData.personality.includes(trait) ? 'selected' : ''}`}
                  onClick={() => toggleMulti('personality', trait, step.maxSelect)}
                >
                  {trait}
                </button>
              ))}
            </div>
            <div className="completion-step-actions">
              <button type="button" className="completion-btn-primary" onClick={handleNext}>
                Sélectionner{localData.personality.length ? ` (${localData.personality.length})` : ''}
              </button>
              <button type="button" className="completion-btn-ignore" onClick={handleIgnore}>Ignorer</button>
            </div>
          </div>
        );
      case 'interests':
        return (
          <div className="completion-step-tags">
            {step.instruction && <p className="completion-instruction">{step.instruction}</p>}
            {Object.entries(INTERESTS_BY_CATEGORY).map(([category, items]) => (
              <div key={category} className="completion-category">
                <h4 className="completion-category-title">{category}</h4>
                <div className="completion-tags-grid">
                  {items.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`completion-tag ${localData.interests.includes(item) ? 'selected' : ''}`}
                      onClick={() => toggleMulti('interests', item, step.maxSelect)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <div className="completion-step-actions">
              <button type="button" className="completion-btn-primary" onClick={handleNext}>
                Sélectionner{localData.interests.length ? ` (${localData.interests.length})` : ''}
              </button>
              <button type="button" className="completion-btn-ignore" onClick={handleIgnore}>Ignorer</button>
            </div>
          </div>
        );
      case 'relocate':
        return (
          <div className="completion-step-binary">
            <button
              type="button"
              className={`completion-option ${localData.ready_to_relocate_abroad === true ? 'selected' : ''}`}
              onClick={() => selectRelocate(true)}
            >
              Oui
            </button>
            <button
              type="button"
              className={`completion-option ${localData.ready_to_relocate_abroad === false ? 'selected' : ''}`}
              onClick={() => selectRelocate(false)}
            >
              Non
            </button>
            <div className="completion-step-actions">
              <button type="button" className="completion-btn-primary" onClick={handleNext}>Suivant</button>
              <button type="button" className="completion-btn-ignore" onClick={handleIgnore}>Ignorer</button>
            </div>
          </div>
        );
      case 'dress':
        return (
          <div className="completion-step-dress">
            {DRESS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`completion-dress-option ${localData.dress_style === opt.value ? 'selected' : ''} ${opt.highlight ? 'highlight' : ''}`}
                onClick={() => selectDress(opt.value)}
              >
                <span>{opt.label}</span>
                {localData.dress_style === opt.value && <span className="completion-dress-check">✓</span>}
              </button>
            ))}
            <div className="completion-step-actions">
              <button type="button" className="completion-btn-primary" onClick={handleNext}>Sélectionner</button>
              <button type="button" className="completion-btn-ignore" onClick={handleIgnore}>Ignorer</button>
            </div>
          </div>
        );
      case 'faith':
        return (
          <div className="completion-step-tags">
            {step.instruction && <p className="completion-instruction">{step.instruction}</p>}
            <div className="completion-tags-grid">
              {FAITH_OPTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`completion-tag ${localData.faith.includes(item) ? 'selected' : ''}`}
                  onClick={() => toggleMulti('faith', item, step.maxSelect)}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="completion-step-actions">
              <button type="button" className="completion-btn-primary" onClick={handleNext}>
                Sélectionner{localData.faith.length ? ` (${localData.faith.length})` : ''}
              </button>
              <button type="button" className="completion-btn-ignore" onClick={handleIgnore}>Ignorer</button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="profile-completion-stepper">
      <div className="completion-stepper-header">
        <button type="button" className="completion-back" onClick={currentStep === 0 ? onClose : () => setCurrentStep(currentStep - 1)}>
          ←
        </button>
        <div className="completion-progress-wrap">
          <div className="completion-progress-bar" style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }} />
        </div>
        <button type="button" className="completion-help" aria-label="Aide">?</button>
      </div>
      <div className="completion-stepper-body">
        <h2 className="completion-step-title">{step.question}</h2>
        {renderStepContent()}
      </div>
    </div>
  );
};

export default ProfileCompletionStepper;
