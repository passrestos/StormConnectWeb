// Options pour "Comment t'habilles-tu ?" (choix unique)
export const DRESS_OPTIONS = [
  { value: 'hijab', label: 'Hijab' },
  { value: 'niqab', label: 'Niqab' },
  { value: 'jilbab', label: 'Jilbab' },
  { value: 'tenue_pudique', label: 'Tenue pudique' },
  { value: 'pas_de_tenue_religieuse', label: 'Pas de tenue religieuse', highlight: true }
];

// Traits de personnalité (max 5) - avec emojis
export const PERSONALITY_TRAITS = [
  '🛍️ Accro au shopping', '🥰 Affectueux(se)', '💪 Affirmé(e)', '🏕️ Aimant être dehors', '🍳 Amateur de brunch',
  '🎯 Ambitieux(se)', '😻 Amoureux des animaux', '👂 Auditeur actif', '💡 Esprit d\'entreprise', '🪖 Aventurier(ère)',
  '👶 Bon contact avec les enfants', '😊 Charismatique', '🦅 Confiant(e)', '💡 Conscient de soi', '☁️ Conservateur(trice)',
  '🦉 Couche-tard', '🎨 Créatif(ve)', '🏛️ Culturel(le)', '😂 Drôle', '❤️ Empathique', '💪 Esprit de compétition',
  '🥳 Extraverti(e)', '🧘 Introverti(e)', '🤝 Généreux(se)', '📚 Intellectuel(le)', '😌 Optimiste', '🕊️ Pacifique',
  '🎭 Passionné(e)', '⏰ Ponctuel(le)', '🤲 Généreux(se)', '🌱 Spontané(e)', '💬 Sociable', '🎯 Persévérant(e)'
];

// Centres d'intérêt par catégorie (max 15 au total) - avec emojis
export const INTERESTS_BY_CATEGORY = {
  Sport: [
    '🚣‍♀️ Aviron', '🏸 Badminton', '⚾ Baseball', '🏀 Basketball', '🥊 Boxe', '💪 Calisthénie', '🏃‍♂️ Course à pied',
    '🏏 Cricket', '🕺 Danser', '🧗‍♀️ Escalade', '🤺 Escrime', '⚽ Football', '🏈 Football américain', '⛳ Golf',
    '🏋️‍♂️ Gym', '🤸‍♀️ Gymnastique', '🏒 Hockey sur glace', '🥋 Mixed Martial Arts', '🏊‍♀️ Natation', '⛸️ Patinage artistique',
    '🛼 Patins à roulettes', '🧘‍♀️ Pilates', '🏉 Rugby', '🛹 Skateboard', '⛷️ Ski', '🏂 Snowboard', '🏍️ Sports mécaniques',
    '🏄‍♂️ Surf', '🎾 Tennis', '🏹 Tir à l\'arc', '⛵ Voile', '🏐 Volleyball'
  ],
  Culture: [
    '🎬 Cinéma', '📚 Lecture', '🎭 Théâtre', '🎨 Peinture', '📷 Photographie', '🎵 Musique', '✈️ Voyage',
    '🍳 Cuisine', '📺 Séries', '🎮 Jeux vidéo', '🏛️ Musées', '✍️ Écriture', '🎤 Chant', '🎸 Guitare', '🎹 Piano'
  ],
  Lifestyle: [
    '☕ Café', '🍵 Thé', '🧘 Méditation', '🌿 Nature', '🐕 Animaux', '👨‍👩‍👧 Famille', '🤝 Amis',
    '💼 Travail', '📖 Développement personnel', '🌍 Écologie', '🛒 Shopping', '🍷 Dégustation'
  ]
};

// Foi - pratique islamique (max 8) - avec emojis
export const FAITH_OPTIONS = [
  '📖 A étudié le Coran', '🧠 Apprentissage de l\'arabe', '😇 Bon Akhlaq', '📚 Conférences islamiques', '📚 Da\'wa',
  '📿 Dhikr', '🤲 Douâa régulier', '📚 Fiqh', '🕌 Fréquente régulièrement la mosquée', '🕋 Hajj accompli',
  '🍽️ Jeûne', '💭 Mémorisateur/-trice du Coran', '🕋 Omra accomplie', '🕌 Prie 5 fois par jour', '🕌 Prie plusieurs fois par jour',
  '🕐 Prie à l\'heure', '🕌 Prière du vendredi', '🤲 Prières surérogatoires (Nafl)', '📖 Récitation du Coran',
  '💰 Sadaqa', '🤲 Soufisme', '🤲 Sunna', '🌙 Tahajudd', '🕌 Tarawih', '🕌 Travail caritatif', '📖 Étude des hadiths', '📖 Études de la Sîra'
];

// Étapes du stepper "Complétez votre profil"
export const COMPLETION_STEPS = [
  { id: 'bio', title: 'Biographie', question: 'Parle-nous de toi, de tes loisirs et de tes projets futurs !' },
  { id: 'personality', title: 'Personnalité', question: 'Comment décrirais-tu ta personnalité ?', instruction: 'Sélectionnez jusqu\'à 5 traits de personnalité pour mettre en valeur votre personnalité !', maxSelect: 5 },
  { id: 'interests', title: 'Centres d\'intérêt', question: 'Quels sont tes centres d\'intérêt ?', instruction: 'Sélectionnez jusqu\'à 15 centres d\'intérêt pour faire ressortir votre profil !', maxSelect: 15 },
  { id: 'relocate', title: 'Déménagement', question: 'Es-tu prêt(e) à déménager à l\'étranger pour te marier ?' },
  { id: 'dress', title: 'Style vestimentaire', question: 'Comment t\'habilles-tu ?' },
  { id: 'faith', title: 'Foi', question: 'Foi', instruction: 'Choisissez jusqu\'à 8 pour décrire ce qui compte le plus dans votre pratique islamique.', maxSelect: 8 }
];
