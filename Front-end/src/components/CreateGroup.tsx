import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, DollarSign, Calendar, Settings, Plus, Trash2, Check } from 'lucide-react';
import { createTontine } from '../utils/api';

interface Member {
  id: string;
  name: string;
  phone: string;
}

const CreateGroup: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [members, setMembers] = useState<Member[]>([]);
  const [newMember, setNewMember] = useState({ name: '', phone: '' });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    contributionAmount: '',
    frequency: 'monthly',
    startDate: '',
    maxMembers: '',
    isPrivate: false,
    autoDistribution: true,
    paymentMethods: ['mobile_money']
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleMemberInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewMember(prev => ({ ...prev, [name]: value }));
  };

  const addMember = () => {
    if (newMember.name.trim() && newMember.phone.trim()) {
      if (parseInt(formData.maxMembers) && members.length >= parseInt(formData.maxMembers)) {
        alert(`Nombre maximum de membres (${formData.maxMembers}) atteint`);
        return;
      }
      const member: Member = {
        id: Date.now().toString(),
        name: newMember.name,
        phone: newMember.phone
      };
      setMembers([...members, member]);
      setNewMember({ name: '', phone: '' });
    }
  };

  const removeMember = (id: string) => {
    setMembers(members.filter(m => m.id !== id));
  };

  const handlePaymentMethodChange = (method: string) => {
    setFormData(prev => ({
      ...prev,
      paymentMethods: prev.paymentMethods.includes(method)
        ? prev.paymentMethods.filter(m => m !== method)
        : [...prev.paymentMethods, method]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (members.length === 0) {
        alert('Veuillez ajouter au moins un membre au groupe');
        return;
      }
      
      // Adapter les champs pour l'API backend
      const groupData = {
        name: formData.name,
        description: formData.description,
        cotisationAmount: Number(formData.contributionAmount),
        frequency: formData.frequency as 'daily' | 'weekly' | 'monthly',
        startDate: formData.startDate,
        maxMembers: formData.maxMembers ? Number(formData.maxMembers) : undefined,
        isPrivate: formData.isPrivate,
        autoDistribution: formData.autoDistribution,
        paymentMethods: formData.paymentMethods,
        // N'envoyer pas createdBy - le backend l'utilise de req.user
        members: members.map(m => ({ name: m.name, phone: m.phone }))
      };
      
      console.log("Submitting group data:", groupData); // Debug
      
      const response = await createTontine(groupData as any);
      console.log("Group created successfully:", response); // Debug
      
      navigate('/dashboard');
    } catch (err: any) {
      console.error("Full error:", err); // Debug
      const errorMsg = err.response?.data?.message || err.message || "Erreur lors de la création du groupe";
      alert(`Erreur: ${errorMsg}`);
    }
  };

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 4));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const steps = [
    { number: 1, title: 'Informations de base', icon: Users },
    { number: 2, title: 'Configuration financière', icon: DollarSign },
    { number: 3, title: 'Ajouter les membres', icon: Plus },
    { number: 4, title: 'Paramètres avancés', icon: Settings }
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour au tableau de bord
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Créer un nouveau groupe</h1>
        <p className="mt-2 text-gray-600">Configurez votre nouvelle tontine en quelques étapes simples</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step) => (
            <div key={step.number} className="flex items-center">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${
                currentStep >= step.number
                  ? 'bg-green-600 border-green-600 text-white'
                  : 'border-gray-300 text-gray-400'
              }`}>
                <step.icon className="w-5 h-5" />
              </div>
              <div className="ml-3">
                <p className={`text-sm font-medium ${
                  currentStep >= step.number ? 'text-green-600' : 'text-gray-400'
                }`}>
                  Étape {step.number}
                </p>
                <p className={`text-xs ${
                  currentStep >= step.number ? 'text-green-600' : 'text-gray-400'
                }`}>
                  {step.title}
                </p>
              </div>
              {step.number < steps.length && (
                <div className={`w-16 h-0.5 ml-4 ${
                  currentStep > step.number ? 'bg-green-600' : 'bg-gray-300'
                }`}></div>
              )}
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Informations de base</h2>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom du groupe *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Ex: Amis du quartier, Collègues bureau..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Décrivez brièvement le but de cette tontine..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre maximum de membres *
              </label>
              <input
                type="number"
                name="maxMembers"
                value={formData.maxMembers}
                onChange={handleInputChange}
                min="3"
                max="50"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Ex: 10, 15, 20..."
                required
              />
              <p className="mt-1 text-xs text-gray-500">Entre 3 et 50 membres maximum</p>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="isPrivate"
                checked={formData.isPrivate}
                onChange={handleInputChange}
                className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
              />
              <label className="ml-2 text-sm text-gray-700">
                Groupe privé (sur invitation uniquement)
              </label>
            </div>
          </div>
        )}

        {/* Step 2: Financial Configuration */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Configuration financière</h2>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Montant de la cotisation *
              </label>
              <div className="relative">
                <input
                  type="number"
                  name="contributionAmount"
                  value={formData.contributionAmount}
                  onChange={handleInputChange}
                  min="1000"
                  className="w-full px-4 py-3 pr-16 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="5000"
                  required
                />
                <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
                  GNF
                </span>
              </div>
              <p className="mt-1 text-xs text-gray-500">Montant minimum: 1,000 GNF</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fréquence des cotisations *
              </label>
              <select
                name="frequency"
                value={formData.frequency}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              >
                <option value="weekly">Hebdomadaire</option>
                <option value="monthly">Mensuelle</option>
                <option value="quarterly">Trimestrielle</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de début *
              </label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleInputChange}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Méthodes de paiement acceptées *
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { id: 'mobile_money', name: 'Mobile Money', desc: 'MTN, Orange, Moov' },
                  { id: 'bank_card', name: 'Carte bancaire', desc: 'Visa, Mastercard' },
                  { id: 'bank_transfer', name: 'Virement bancaire', desc: 'Transfert direct' },
                  { id: 'cash', name: 'Espèces', desc: 'Paiement en liquide' }
                ].map((method) => (
                  <label key={method.id} className="flex items-start space-x-3 p-4 border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.paymentMethods.includes(method.id)}
                      onChange={() => handlePaymentMethodChange(method.id)}
                      className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 mt-1"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{method.name}</p>
                      <p className="text-xs text-gray-500">{method.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Add Members */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Ajouter les membres du groupe</h2>
            
            <div className="bg-blue-50 p-4 rounded-xl mb-6">
              <p className="text-sm text-blue-700">
                <strong>Membres ajoutés:</strong> {members.length} / {formData.maxMembers || '∞'}
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom du membre *
                </label>
                <input
                  type="text"
                  name="name"
                  value={newMember.name}
                  onChange={handleMemberInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Ex: Jean Dupont"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Numéro de téléphone *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={newMember.phone}
                  onChange={handleMemberInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Ex: +229 97 45 67 89"
                />
              </div>

              <button
                type="button"
                onClick={addMember}
                className="w-full px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium flex items-center justify-center"
              >
                <Plus className="w-5 h-5 mr-2" />
                Ajouter le membre
              </button>
            </div>

            {/* Members List */}
            {members.length > 0 && (
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Liste des membres ({members.length})
                </h3>
                <div className="space-y-3">
                  {members.map((member, index) => (
                    <div key={member.id} className="flex items-center justify-between bg-gray-50 p-4 rounded-xl border border-gray-200">
                      <div className="flex items-center flex-1">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-700 font-medium text-sm mr-4">
                          {index + 1}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{member.name}</p>
                          <p className="text-xs text-gray-500">{member.phone}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeMember(member.id)}
                        className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 4: Advanced Settings */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Paramètres avancés</h2>
            
            <div className="bg-gray-50 p-6 rounded-xl">
              <div className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  name="autoDistribution"
                  checked={formData.autoDistribution}
                  onChange={handleInputChange}
                  className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 mt-1"
                />
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-900">
                    Distribution automatique
                  </label>
                  <p className="text-xs text-gray-500 mt-1">
                    Le système distribuera automatiquement les fonds selon l'ordre défini. 
                    Si désactivé, vous devrez valider manuellement chaque distribution.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 p-6 rounded-xl">
              <h3 className="text-sm font-semibold text-blue-900 mb-3">Récapitulatif de votre groupe</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-blue-700">Nom:</span>
                  <span className="ml-2 text-blue-900 font-medium">{formData.name || 'Non défini'}</span>
                </div>
                <div>
                  <span className="text-blue-700">Membres max:</span>
                  <span className="ml-2 text-blue-900 font-medium">{formData.maxMembers || 'Non défini'}</span>
                </div>
                <div>
                  <span className="text-blue-700">Cotisation:</span>
                  <span className="ml-2 text-blue-900 font-medium">
                    {formData.contributionAmount ? `${formData.contributionAmount} GNF` : 'Non défini'}
                  </span>
                </div>
                <div>
                  <span className="text-blue-700">Fréquence:</span>
                  <span className="ml-2 text-blue-900 font-medium">
                    {formData.frequency === 'weekly' ? 'Hebdomadaire' : 
                     formData.frequency === 'monthly' ? 'Mensuelle' : 'Trimestrielle'}
                  </span>
                </div>
                <div>
                  <span className="text-blue-700">Date de début:</span>
                  <span className="ml-2 text-blue-900 font-medium">
                    {formData.startDate ? new Date(formData.startDate).toLocaleDateString('fr-FR') : 'Non défini'}
                  </span>
                </div>
                <div>
                  <span className="text-blue-700">Type:</span>
                  <span className="ml-2 text-blue-900 font-medium">{formData.isPrivate ? 'Privé' : 'Public'}</span>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl">
              <div className="flex">
                <div className="flex-shrink-0">
                  <Calendar className="h-5 w-5 text-yellow-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800">
                    Information importante
                  </h3>
                  <div className="mt-2 text-sm text-yellow-700">
                    <p>Une fois le groupe créé, certains paramètres ne pourront plus être modifiés (montant de cotisation, fréquence). Assurez-vous que toutes les informations sont correctes.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between pt-8 mt-8 border-t border-gray-200">
          <button
            type="button"
            onClick={prevStep}
            className={`px-6 py-3 rounded-xl border transition-colors ${
              currentStep === 1
                ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
            disabled={currentStep === 1}
          >
            Précédent
          </button>

          <div className="flex space-x-4">
            {currentStep < 4 ? (
              <button
                type="button"
                onClick={nextStep}
                className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium"
              >
                Suivant
              </button>
            ) : (
              <button
                type="submit"
                className="px-8 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium flex items-center"
              >
                <Check className="w-5 h-5 mr-2" />
                Créer le groupe
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateGroup;