import React, { useState } from 'react';
import { User, Mail, Phone, CreditCard, Bell, Shield } from 'lucide-react';
import { getProfile } from '../utils/api';



interface Notifications {
  email: boolean;
  sms: boolean;
  push: boolean;
  reminders: boolean;
}

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  address: string;
  notifications: Notifications;
}

const Profile: React.FC = () => {
  const [activeTab, setActiveTab] = useState('personal');
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    address: '',
    notifications: {
      email: true,
      sms: true,
      push: true,
      reminders: true
    }
  });

  React.useEffect(() => {
    // Charger le profile depuis l'API si possible, fallback localStorage
    (async () => {
      try {
        const user = await getProfile();
        if (user) {
          let firstName = '';
          let lastName = '';
          if (user.name) {
            const parts = user.name.split(' ');
            firstName = parts[0] || '';
            lastName = parts.slice(1).join(' ');
          }
          setFormData(prev => ({
            ...prev,
            firstName,
            lastName,
            email: user.email || '',
            phone: user.phone || ''
          }));
          return;
        }
      } catch (e) {
        // fallback to localStorage
      }

      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          let firstName = '';
          let lastName = '';
          if (user.name) {
            const parts = user.name.split(' ');
            firstName = parts[0] || '';
            lastName = parts.slice(1).join(' ');
          }
          setFormData(prev => ({
            ...prev,
            firstName,
            lastName,
            email: user.email || '',
            phone: user.phone || ''
          }));
        } catch (err) {
          // ignore
        }
      }
    })();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    if (name.startsWith('notifications.')) {
      const child = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        notifications: {
          ...prev.notifications,
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const tabs = [
    { id: 'personal', name: 'Informations personnelles', icon: User },
    { id: 'payment', name: 'Moyens de paiement', icon: CreditCard },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'security', name: 'Sécurité', icon: Shield },
  ];

  const stats = [
    { name: 'Groupes actifs', value: '8', color: 'bg-blue-500' },
    { name: 'Total cotisé', value: '450k GNF', color: 'bg-green-500' },
    { name: 'Total reçu', value: '280k GNF', color: 'bg-orange-500' },
    { name: 'Taux de participation', value: '98%', color: 'bg-purple-500' }
  ];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Mon Profil</h1>
        <p className="mt-2 text-gray-600">Gérez vos informations personnelles et préférences</p>
      </div>

      {/* Profile Summary */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div className="flex items-center space-x-6">
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-white">
                {formData.firstName.charAt(0)}{formData.lastName.charAt(0)}
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {formData.firstName} {formData.lastName}
              </h2>
              <p className="text-gray-600 flex items-center mt-1">
                <Mail className="w-4 h-4 mr-2" />
                {formData.email}
              </p>
              <p className="text-gray-600 flex items-center mt-1">
                <Phone className="w-4 h-4 mr-2" />
                {formData.phone}
              </p>
            </div>
          </div>
          
          <div className="mt-6 md:mt-0">
            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center mx-auto mb-2`}>
                    <span className="text-white font-bold text-sm">{stat.value}</span>
                  </div>
                  <p className="text-xs text-gray-600">{stat.name}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4 mr-2" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Personal Information Tab */}
          {activeTab === 'personal' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Informations personnelles</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prénom
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Téléphone
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date de naissance
                  </label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Adresse
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium">
                  Sauvegarder les modifications
                </button>
              </div>
            </div>
          )}

          {/* Payment Methods Tab */}
          {activeTab === 'payment' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Moyens de paiement</h3>
                <button className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium">
                  Ajouter un moyen de paiement
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Mobile Money */}
                <div className="border border-gray-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
                        <Phone className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">Mobile Money</h4>
                        <p className="text-sm text-gray-600">MTN • **** 56 78</p>
                      </div>
                    </div>
                    <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full">
                      Principal
                    </span>
                  </div>
                  <div className="flex space-x-3">
                    <button className="flex-1 text-sm text-blue-600 hover:text-blue-700 font-medium">
                      Modifier
                    </button>
                    <button className="flex-1 text-sm text-red-600 hover:text-red-700 font-medium">
                      Supprimer
                    </button>
                  </div>
                </div>

                {/* Bank Card */}
                <div className="border border-gray-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                        <CreditCard className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">Carte bancaire</h4>
                        <p className="text-sm text-gray-600">Visa • **** 1234</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-3">
                    <button className="flex-1 text-sm text-blue-600 hover:text-blue-700 font-medium">
                      Modifier
                    </button>
                    <button className="flex-1 text-sm text-red-600 hover:text-red-700 font-medium">
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Préférences de notification</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between py-4 border-b border-gray-200">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">Notifications par email</h4>
                    <p className="text-sm text-gray-600">Recevez les notifications importantes par email</p>
                  </div>
                  <input
                    type="checkbox"
                    name="notifications.email"
                    checked={formData.notifications.email}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                  />
                </div>

                <div className="flex items-center justify-between py-4 border-b border-gray-200">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">Notifications SMS</h4>
                    <p className="text-sm text-gray-600">Recevez les notifications par SMS</p>
                  </div>
                  <input
                    type="checkbox"
                    name="notifications.sms"
                    checked={formData.notifications.sms}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                  />
                </div>

                <div className="flex items-center justify-between py-4 border-b border-gray-200">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">Notifications push</h4>
                    <p className="text-sm text-gray-600">Recevez les notifications sur votre appareil</p>
                  </div>
                  <input
                    type="checkbox"
                    name="notifications.push"
                    checked={formData.notifications.push}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                  />
                </div>

                <div className="flex items-center justify-between py-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">Rappels de cotisation</h4>
                    <p className="text-sm text-gray-600">Recevez des rappels avant les échéances</p>
                  </div>
                  <input
                    type="checkbox"
                    name="notifications.reminders"
                    checked={formData.notifications.reminders}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium">
                  Sauvegarder les préférences
                </button>
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Sécurité du compte</h3>
              
              <div className="space-y-6">
                {/* Change Password */}
                <div className="bg-gray-50 p-6 rounded-xl">
                  <h4 className="text-sm font-semibold text-gray-900 mb-4">Changer le mot de passe</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Mot de passe actuel
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nouveau mot de passe
                      </label>
                      <input
                        type="password"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  <button className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium">
                    Changer le mot de passe
                  </button>
                </div>

                {/* Two-Factor Authentication */}
                <div className="bg-blue-50 p-6 rounded-xl">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-semibold text-blue-900 mb-2">Authentification à deux facteurs</h4>
                      <p className="text-sm text-blue-700">
                        Ajoutez une couche de sécurité supplémentaire à votre compte
                      </p>
                    </div>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium">
                      Activer
                    </button>
                  </div>
                </div>

                {/* Active Sessions */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-4">Sessions actives</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-gray-900">Session actuelle</p>
                        <p className="text-xs text-gray-600">Chrome • Abidjan, CI • Maintenant</p>
                      </div>
                      <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full">
                        Actuel
                      </span>
                    </div>
                  </div>
                </div>

                {/* Delete Account */}
                <div className="bg-red-50 p-6 rounded-xl border border-red-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-semibold text-red-900 mb-2">Supprimer le compte</h4>
                      <p className="text-sm text-red-700">
                        Cette action est irréversible. Toutes vos données seront définitivement supprimées.
                      </p>
                    </div>
                    <button className="px-4 py-2 border border-red-300 text-red-700 rounded-xl hover:bg-red-100 transition-colors font-medium">
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;