import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Users, DollarSign, Calendar, CheckCircle, AlertCircle, Mail, Phone } from 'lucide-react';

interface GroupInvitation {
  id: number;
  groupName: string;
  groupDescription: string;
  contributionAmount: number;
  frequency: string;
  totalMembers: number;
  maxMembers: number;
  invitedBy: string;
  personalMessage?: string;
  token: string;
  status: 'valid' | 'expired' | 'already_member' | 'invalid';
}

const JoinGroup: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [invitation, setInvitation] = useState<GroupInvitation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [joinForm, setJoinForm] = useState({
    name: '',
    email: '',
    phone: '',
    acceptTerms: false
  });
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    if (token) {
      fetchInvitation();
    }
  }, [token]);

  const fetchInvitation = async () => {
    try {
      // Mock data - would come from API
      const mockInvitation: GroupInvitation = {
        id: 1,
        groupName: 'Amis d\'enfance',
        groupDescription: 'Notre groupe de tontine entre amis depuis l\'enfance',
        contributionAmount: 50000,
        frequency: 'monthly',
        totalMembers: 8,
        maxMembers: 12,
        invitedBy: 'Jean Dupont',
        personalMessage: 'Salut ! J\'aimerais t\'inviter à rejoindre notre groupe de tontine. On se retrouve chaque mois et c\'est un excellent moyen d\'épargner ensemble.',
        token: token!,
        status: 'valid'
      };

      setInvitation(mockInvitation);
    } catch (err) {
      setError('Invitation non trouvée ou expirée');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinGroup = async () => {
    if (!joinForm.name.trim() || !joinForm.email.trim() || !joinForm.acceptTerms) {
      alert('Veuillez remplir tous les champs requis');
      return;
    }

    setJoining(true);
    try {
      // API call to join group would go here
      // await joinGroupWithToken(token!, joinForm);
      
      // Simulate success
      setTimeout(() => {
        alert('Félicitations ! Vous avez rejoint le groupe avec succès.');
        navigate('/dashboard');
      }, 1000);
    } catch (err) {
      alert('Erreur lors de l\'adhésion au groupe');
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Vérification de l'invitation...</p>
        </div>
      </div>
    );
  }

  if (error || !invitation) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-sm p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Invitation invalide</h2>
          <p className="text-gray-600 mb-6">
            {error || 'Cette invitation n\'existe pas ou a expiré.'}
          </p>
          <button
            onClick={() => navigate('/')}
            className="w-full px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  if (invitation.status === 'already_member') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-sm p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Déjà membre</h2>
          <p className="text-gray-600 mb-6">
            Vous êtes déjà membre de ce groupe de tontine.
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
          >
            Aller au tableau de bord
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-600 to-green-700 p-6 text-white">
            <div className="text-center">
              <Users className="w-12 h-12 mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-2">Invitation à rejoindre</h1>
              <h2 className="text-xl font-semibold">{invitation.groupName}</h2>
            </div>
          </div>

          <div className="p-6">
            {/* Group Info */}
            <div className="mb-8">
              <div className="bg-gray-50 p-4 rounded-xl mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">À propos du groupe</h3>
                <p className="text-gray-600 mb-4">{invitation.groupDescription}</p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-4 h-4 text-green-500" />
                    <div>
                      <p className="text-sm text-gray-600">Cotisation</p>
                      <p className="font-semibold">{invitation.contributionAmount.toLocaleString()} GNF</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-600">Fréquence</p>
                      <p className="font-semibold">Mensuelle</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-purple-500" />
                    <div>
                      <p className="text-sm text-gray-600">Membres</p>
                      <p className="font-semibold">{invitation.totalMembers}/{invitation.maxMembers}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal Message */}
              {invitation.personalMessage && (
                <div className="bg-blue-50 p-4 rounded-xl mb-6">
                  <h3 className="text-md font-semibold text-blue-900 mb-2">
                    Message de {invitation.invitedBy}
                  </h3>
                  <p className="text-blue-800">{invitation.personalMessage}</p>
                </div>
              )}
            </div>

            {/* Join Form */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Vos informations</h3>
              
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom complet *
                  </label>
                  <input
                    type="text"
                    value={joinForm.name}
                    onChange={(e) => setJoinForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    placeholder="Jean Dupont"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="email"
                      value={joinForm.email}
                      onChange={(e) => setJoinForm(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                      placeholder="jean@exemple.com"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Téléphone
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="tel"
                      value={joinForm.phone}
                      onChange={(e) => setJoinForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                      placeholder="+225 XX XX XX XX XX"
                    />
                  </div>
                </div>
              </div>

              {/* Terms */}
              <div className="flex items-start space-x-3">
                <input
                  id="accept-terms"
                  type="checkbox"
                  checked={joinForm.acceptTerms}
                  onChange={(e) => setJoinForm(prev => ({ ...prev, acceptTerms: e.target.checked }))}
                  className="mt-1 h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                />
                <label htmlFor="accept-terms" className="text-sm text-gray-600">
                  J'accepte les <a href="#" className="text-green-600 hover:text-green-700">conditions d'utilisation</a> et 
                  je confirme vouloir rejoindre ce groupe de tontine. Je m'engage à respecter les règles de cotisation.
                </label>
              </div>

              {/* Actions */}
              <div className="flex space-x-4 pt-6">
                <button
                  onClick={() => navigate('/')}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                >
                  Annuler
                </button>
                <button
                  onClick={handleJoinGroup}
                  disabled={!joinForm.name.trim() || !joinForm.email.trim() || !joinForm.acceptTerms || joining}
                  className="flex-1 px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {joining ? 'Adhésion...' : 'Rejoindre le groupe'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JoinGroup;