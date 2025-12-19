import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Users, 
  DollarSign, 
  Calendar,
  Settings,
  Plus,
  Send,
  Crown,
  CheckCircle,
  Clock,
  AlertCircle,
  Mail,
  Phone,
  Edit,
  Trash2,
  UserPlus,
  Copy,
  Search,
  Filter,
  MoreVertical,
  Shield,
  Ban
} from 'lucide-react';
import { getTontineDetail, getNextBeneficiary, inviteMember, addCotisation, getCotisations } from '../utils/api';

const TontineGroup: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [inviteData, setInviteData] = useState({
    email: '',
    name: '',
    phone: '',
    message: ''
  });

  const [groupData, setGroupData] = useState<any | null>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [nextBeneficiary, setNextBeneficiary] = useState<any>(null);
  const [cotisations, setCotisations] = useState<any[]>([]);

  const handleInviteChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setInviteData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  useEffect(() => {
    const fetchGroup = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const data = await getTontineDetail(id as string);
        const groupDataTyped = data as any;
        setGroupData(groupDataTyped);
        setMembers(groupDataTyped.members || []);
        setTransactions(groupDataTyped.transactions || []);
      } catch (err) {
        console.error('Erreur fetchGroup:', err);
      } finally {
        setLoading(false);
      }
    };

    const fetchNext = async () => {
      if (!id) return;
      try {
        const nb = await getNextBeneficiary(id as string);
        setNextBeneficiary(nb);
      } catch (err) {
        // ignore
      }
    };

    const fetchCotisations = async () => {
      if (!id) return;
      try {
        const c = await getCotisations(id as string);
        setCotisations(Array.isArray(c) ? c : []);
      } catch (err) {
        // ignore
      }
    };

    fetchGroup();
    fetchNext();
    fetchCotisations();
  }, [id]);

  const handleSendInvite = () => {
    (async () => {
      try {
        await inviteMember(id as string, inviteData);
        alert('Invitation envoyée');
      } catch (err) {
        console.error('Erreur invitation:', err);
        alert('Erreur lors de l\'envoi');
      } finally {
        setShowInviteModal(false);
        setInviteData({ email: '', name: '', phone: '', message: '' });
      }
    })();
  };

  const handleMemberAction = (action: string, memberId: number) => {
    console.log(`${action} member:`, memberId);
    setShowMemberModal(false);
  };

  const copyInviteCode = () => {
    navigator.clipboard.writeText(groupData.inviteCode);
  };

  const filteredMembers = members.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || member.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const handlePayment = () => {
    setShowPaymentModal(true);
  };

  const handleAddCotisation = async (amount: number) => {
    if (!id) return;
    try {
      await addCotisation(id as string, amount);
      const c = await getCotisations(id as string);
      setCotisations(Array.isArray(c) ? c : []);
      alert('Cotisation enregistrée');
    } catch (err) {
      console.error('Erreur cotisation:', err);
      alert('Erreur lors de la cotisation');
    }
  };

  const tabs = [
    { id: 'overview', name: 'Vue d\'ensemble', icon: Users },
    { id: 'members', name: 'Membres', icon: Users },
    { id: 'transactions', name: 'Transactions', icon: DollarSign },
    { id: 'settings', name: 'Paramètres', icon: Settings },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour au tableau de bord
        </button>
        
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{groupData.name}</h1>
            <p className="mt-2 text-gray-600">{groupData.description}</p>
          </div>
          
          <div className="mt-4 lg:mt-0 flex space-x-4">
            <button
              onClick={handlePayment}
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium"
            >
              <Send className="w-4 h-4 mr-2" />
              Effectuer ma cotisation
            </button>
            {groupData.isAdmin && (
              <button className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium">
                <Plus className="w-4 h-4 mr-2" />
                Inviter
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Membres</p>
              <p className="text-2xl font-bold text-gray-900">{groupData.totalMembers}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pot actuel</p>
              <p className="text-2xl font-bold text-gray-900">{groupData.totalCollected.toLocaleString()} GNF</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Cycle actuel</p>
              <p className="text-2xl font-bold text-gray-900">{groupData.currentCycle}/{groupData.totalCycles}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Prochaine échéance</p>
              <p className="text-lg font-bold text-gray-900">
                {new Date(groupData.nextPaymentDate).toLocaleDateString('fr-FR', { 
                  day: 'numeric', 
                  month: 'short' 
                })}
              </p>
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
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Progress */}
              <div className="bg-gray-50 p-6 rounded-xl">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Progression du cycle actuel</h3>
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Cotisations reçues</span>
                  <span>{groupData.progress}% ({Math.floor(groupData.totalMembers * groupData.progress / 100)}/{groupData.totalMembers})</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-green-500 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${groupData.progress}%` }}
                  ></div>
                </div>
              </div>

              {/* Next Beneficiary */}
              <div className="bg-blue-50 p-6 rounded-xl">
                <h3 className="text-lg font-semibold text-blue-900 mb-4">Prochain bénéficiaire</h3>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-medium">MK</span>
                  </div>
                  <div>
                    <p className="font-semibold text-blue-900">Marie Kouame</p>
                    <p className="text-sm text-blue-700">Recevra le pot le {new Date(groupData.nextPaymentDate).toLocaleDateString('fr-FR')}</p>
                  </div>
                  <Crown className="w-5 h-5 text-yellow-500 ml-auto" />
                </div>
              </div>

              {/* Recent Activity */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Activité récente</h3>
                <div className="space-y-3">
                  {transactions.slice(0, 3).map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          transaction.type === 'contribution' ? 'bg-blue-100' : 'bg-green-100'
                        }`}>
                          {transaction.type === 'contribution' ? (
                            <Send className="w-4 h-4 text-blue-600" />
                          ) : (
                            <DollarSign className="w-4 h-4 text-green-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{transaction.member}</p>
                          <p className="text-sm text-gray-600">
                            {transaction.type === 'contribution' ? 'Cotisation' : 'Gain reçu'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">{transaction.amount.toLocaleString()} GNF</p>
                        <p className="text-xs text-gray-500">{new Date(transaction.date).toLocaleDateString('fr-FR')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Members Tab */}
          {activeTab === 'members' && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Membres du groupe</h3>
                  <p className="text-sm text-gray-600">{members.length} membres actifs</p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Rechercher un membre..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                    />
                  </div>
                  
                  {/* Filter */}
                  <div className="relative">
                    <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="pl-10 pr-8 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm appearance-none bg-white"
                    >
                      <option value="all">Tous</option>
                      <option value="paid">Payé</option>
                      <option value="pending">En attente</option>
                      <option value="overdue">En retard</option>
                    </select>
                  </div>
                  
                  {groupData.isAdmin && (
                    <button 
                      onClick={() => setShowInviteModal(true)}
                      className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium text-sm whitespace-nowrap"
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      Inviter
                    </button>
                  )}
                </div>
              </div>

              {/* Members Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMembers.map((member) => (
                  <div key={member.id} className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-md transition-all duration-200">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center shadow-sm">
                          <span className="text-white text-sm font-bold">{member.avatar}</span>
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-semibold text-gray-900">{member.name}</h4>
                            {member.isAdmin && <Crown className="w-4 h-4 text-yellow-500" />}
                          </div>
                          <p className="text-sm text-gray-600">Position #{member.position}</p>
                        </div>
                      </div>
                      
                      {groupData.isAdmin && !member.isAdmin && (
                        <div className="relative">
                          <button 
                            onClick={() => {
                              setSelectedMember(member);
                              setShowMemberModal(true);
                            }}
                            className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Mail className="w-4 h-4" />
                        <span className="truncate">{member.email}</span>
                      </div>
                      
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Phone className="w-4 h-4" />
                        <span>{member.phone}</span>
                      </div>
                      
                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        <div className="text-center">
                          <p className="text-xs text-gray-500">Total cotisé</p>
                          <p className="font-semibold text-gray-900">{member.totalContributions.toLocaleString()} GNF</p>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {member.status === 'paid' && (
                            <div className="flex items-center space-x-1">
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span className="text-xs font-medium text-green-600">À jour</span>
                            </div>
                          )}
                          {member.status === 'pending' && (
                            <div className="flex items-center space-x-1">
                              <Clock className="w-4 h-4 text-yellow-500" />
                              <span className="text-xs font-medium text-yellow-600">En attente</span>
                            </div>
                          )}
                          {member.status === 'overdue' && (
                            <div className="flex items-center space-x-1">
                              <AlertCircle className="w-4 h-4 text-red-500" />
                              <span className="text-xs font-medium text-red-600">En retard</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {filteredMembers.length === 0 && (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun membre trouvé</h3>
                  <p className="text-gray-600">
                    {searchTerm || filterStatus !== 'all' 
                      ? 'Essayez de modifier vos critères de recherche'
                      : 'Commencez par inviter des membres à rejoindre votre groupe'
                    }
                  </p>
                </div>
              )}
              
              {/* Invite Code Section */}
              {groupData.isAdmin && (
                <div className="mt-8 bg-blue-50 p-6 rounded-xl border border-blue-200">
                  <h4 className="text-sm font-semibold text-blue-900 mb-3">Code d'invitation du groupe</h4>
                  <div className="flex items-center space-x-3">
                    <div className="flex-1 bg-white p-3 rounded-lg border border-blue-200">
                      <code className="text-lg font-mono text-blue-900">{groupData.inviteCode}</code>
                    </div>
                    <button
                      onClick={copyInviteCode}
                      className="flex items-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copier
                    </button>
                  </div>
                  <p className="text-xs text-blue-700 mt-2">
                    Partagez ce code avec les personnes que vous souhaitez inviter dans le groupe
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Transactions Tab */}
          {activeTab === 'transactions' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Historique des transactions</h3>
                  <p className="text-sm text-gray-600">{transactions.length} transactions au total</p>
                </div>
                <div className="flex space-x-3">
                  <select className="px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm">
                    <option>Toutes les transactions</option>
                    <option>Cotisations</option>
                    <option>Gains reçus</option>
                  </select>
                  <select className="px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm">
                    <option>Ce mois</option>
                    <option>3 derniers mois</option>
                    <option>Cette année</option>
                  </select>
                </div>
              </div>
              
              <div className="space-y-4">
                {transactions.map((transaction) => (
                  <div key={transaction.id} className="bg-white p-4 border border-gray-200 rounded-xl hover:shadow-sm transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          transaction.type === 'contribution' ? 'bg-blue-100' : 'bg-green-100'
                        }`}>
                          {transaction.type === 'contribution' ? (
                            <Send className="w-5 h-5 text-blue-600" />
                          ) : (
                            <DollarSign className="w-5 h-5 text-green-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{transaction.member}</p>
                          <p className="text-sm text-gray-600">
                            {transaction.type === 'contribution' ? 'Cotisation versée' : 'Gain reçu'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(transaction.date).toLocaleDateString('fr-FR', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-xl font-bold ${
                          transaction.type === 'contribution' ? 'text-blue-600' : 'text-green-600'
                        }`}>
                          {transaction.type === 'contribution' ? '+' : ''}{transaction.amount.toLocaleString()} GNF
                        </p>
                        <div className="flex items-center justify-end space-x-1 mt-1">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-xs text-green-600 font-medium">Confirmé</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {transactions.length === 0 && (
                <div className="text-center py-12">
                  <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune transaction</h3>
                  <p className="text-gray-600">Les transactions apparaîtront ici une fois que les membres commenceront à cotiser</p>
                </div>
              )}
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Paramètres du groupe</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nom du groupe</label>
                    <input
                      type="text"
                      value={groupData.name}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                      disabled={!groupData.isAdmin}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea
                      value={groupData.description}
                      rows={3}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                      disabled={!groupData.isAdmin}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Montant de cotisation</label>
                    <div className="mt-1 relative">
                      <input
                        type="number"
                        value={groupData.contributionAmount}
                        className="block w-full px-3 py-2 pr-12 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 bg-gray-50"
                        disabled
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                        <span className="text-gray-500 sm:text-sm">GNF</span>
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">Ce paramètre ne peut pas être modifié après la création</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Fréquence</label>
                    <select
                      value={groupData.frequency}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 bg-gray-50"
                      disabled
                    >
                      <option value="monthly">Mensuelle</option>
                    </select>
                    <p className="mt-1 text-xs text-gray-500">Ce paramètre ne peut pas être modifié après la création</p>
                  </div>
                </div>
              </div>

              {groupData.isAdmin && (
                <div className="pt-6 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">Zone de danger</h4>
                      <p className="text-sm text-gray-600">Actions irréversibles sur le groupe</p>
                    </div>
                    <button className="px-4 py-2 border border-red-300 text-red-700 rounded-xl hover:bg-red-50 transition-colors font-medium">
                      Supprimer le groupe
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Inviter un nouveau membre</h3>
              <button
                onClick={() => setShowInviteModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nom complet *</label>
                <input
                  type="text"
                  name="name"
                  value={inviteData.name}
                  onChange={handleInviteChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Ex: Marie Kouame"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={inviteData.email}
                  onChange={handleInviteChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="marie@email.com"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                <input
                  type="tel"
                  name="phone"
                  value={inviteData.phone}
                  onChange={handleInviteChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="+225 XX XX XX XX XX"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message personnalisé</label>
                <textarea
                  name="message"
                  value={inviteData.message}
                  onChange={handleInviteChange}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Rejoins notre groupe de tontine..."
                />
              </div>
            </div>

            <div className="flex space-x-4 mt-6">
              <button
                onClick={() => setShowInviteModal(false)}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
              >
                Annuler
              </button>
              <button
                onClick={handleSendInvite}
                className="flex-1 px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium"
              >
                Envoyer l'invitation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Member Actions Modal */}
      {showMemberModal && selectedMember && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-white text-lg font-bold">{selectedMember.avatar}</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">{selectedMember.name}</h3>
              <p className="text-sm text-gray-600">{selectedMember.email}</p>
            </div>
            
            <div className="space-y-3">
              <button
                onClick={() => handleMemberAction('promote', selectedMember.id)}
                className="w-full flex items-center px-4 py-3 text-left text-gray-700 hover:bg-gray-50 rounded-xl transition-colors"
              >
                <Shield className="w-5 h-5 mr-3 text-blue-500" />
                Promouvoir administrateur
              </button>
              
              <button
                onClick={() => handleMemberAction('edit', selectedMember.id)}
                className="w-full flex items-center px-4 py-3 text-left text-gray-700 hover:bg-gray-50 rounded-xl transition-colors"
              >
                <Edit className="w-5 h-5 mr-3 text-gray-500" />
                Modifier les informations
              </button>
              
              <button
                onClick={() => handleMemberAction('suspend', selectedMember.id)}
                className="w-full flex items-center px-4 py-3 text-left text-yellow-700 hover:bg-yellow-50 rounded-xl transition-colors"
              >
                <Ban className="w-5 h-5 mr-3 text-yellow-500" />
                Suspendre temporairement
              </button>
              
              <button
                onClick={() => handleMemberAction('remove', selectedMember.id)}
                className="w-full flex items-center px-4 py-3 text-left text-red-700 hover:bg-red-50 rounded-xl transition-colors"
              >
                <Trash2 className="w-5 h-5 mr-3 text-red-500" />
                Retirer du groupe
              </button>
            </div>

            <button
              onClick={() => setShowMemberModal(false)}
              className="w-full mt-6 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Effectuer ma cotisation</h3>
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Montant à payer</p>
              <p className="text-2xl font-bold text-gray-900">{groupData.contributionAmount.toLocaleString()} GNF</p>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Méthode de paiement</label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500">
                <option>Mobile Money (MTN)</option>
                <option>Mobile Money (Orange)</option>
                <option>Carte bancaire</option>
              </select>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => setShowPaymentModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
              >
                Payer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TontineGroup;