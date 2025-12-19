import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  DollarSign,
  TrendingUp,
  Calendar,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle
} from 'lucide-react';
import { getTontines } from '../utils/api';

function Dashboard() {
  const [groups, setGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [recentGroups, setRecentGroups] = useState<any[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);

  // Stats dynamiques
  const stats = [
    {
      name: 'Groupes Actifs',
      value: groups.length.toString(),
      change: '',
      changeType: 'neutral',
      icon: Users,
      color: 'bg-blue-500'
    },
    {
      name: 'Cotisations du Mois',
      value: groups.reduce((acc, g) => acc + (g.cotisationAmount || 0), 0).toLocaleString() + ' GNF',
      change: '',
      changeType: 'neutral',
      icon: DollarSign,
      color: 'bg-green-500'
    },
    {
      name: 'Prochain Gain',
      value: '-',
      change: '',
      changeType: 'neutral',
      icon: TrendingUp,
      color: 'bg-orange-500'
    },
    {
      name: 'Échéances',
      value: '-',
      change: '',
      changeType: 'neutral',
      icon: Calendar,
      color: 'bg-purple-500'
    }
  ];

  useEffect(() => {
    const fetchGroups = async () => {
      setLoading(true);
      try {
        const data = await getTontines();
        setGroups(data as any[]);

        // Groupes récents : les 3 plus récents par date de création
        const sortedGroups = [...data].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setRecentGroups(
          sortedGroups.slice(0, 3).map(g => ({
            id: g.id,
            name: g.name,
            members: g.members ? g.members.length : 0,
            amount: g.cotisationAmount ? `${g.cotisationAmount.toLocaleString()} GNF` : '-',
            nextDate: g.nextDate || g.createdAt || '',
            status: g.status || 'pending',
            progress: g.progress || 0 // à adapter selon tes données
          }))
        );

        // Transactions récentes : les 5 dernières toutes tontines confondues
        const transactions: any[] = [];
        data.forEach(g => {
          if (g.transactions && Array.isArray(g.transactions)) {
            g.transactions.forEach((t: any) => {
              transactions.push({
                id: t.id,
                type: t.type || 'contribution',
                group: g.name,
                amount: t.amount ? `${t.amount.toLocaleString()} GNF` : '',
                date: t.date || t.createdAt || '',
                status: t.status || 'pending'
              });
            });
          }
        });
        transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setRecentTransactions(transactions.slice(0, 5));
      } catch (e) {
        setGroups([]);
        setRecentGroups([]);
        setRecentTransactions([]);
      } finally {
        setLoading(false);
      }
    };
    fetchGroups();
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="mt-2 text-gray-600">Vue d'ensemble de vos tontines et activités récentes</p>
        </div>
        <Link
          to="/create-group"
          className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nouveau Groupe
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center">
              {stat.changeType === 'increase' && (
                <ArrowUpRight className="w-4 h-4 text-green-500" />
              )}
              {stat.changeType === 'decrease' && (
                <ArrowDownRight className="w-4 h-4 text-red-500" />
              )}
              {stat.changeType === 'neutral' && (
                <Clock className="w-4 h-4 text-gray-500" />
              )}
              <span className={`text-sm ml-1 ${stat.changeType === 'increase' ? 'text-green-600' :
                  stat.changeType === 'decrease' ? 'text-red-600' : 'text-gray-600'}`}>
                {stat.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Groups */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Groupes Récents</h2>
            <Link to="/groups" className="text-green-600 hover:text-green-700 font-medium text-sm">
              Voir tout
            </Link>
          </div>
          <div className="space-y-4">
            {recentGroups.map((group) => (
              <div key={group.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{group.name}</h3>
                    <p className="text-sm text-gray-600">{group.members} membres</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{group.amount}</p>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      group.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {group.status === 'active' ? 'Actif' : 'En attente'}
                    </span>
                  </div>
                </div>
                <Link 
                  to={`/group/${group.id}`}
                  className="block mt-3 text-center py-2 px-4 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium"
                >
                  Voir les détails
                </Link>
                <div className="mb-2">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Progression</span>
                    <span>{group.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${group.progress}%` }}
                    ></div>
                  </div>
                </div>
                <p className="text-xs text-gray-500">
                  Prochaine échéance: {
                    group.nextDate
                      ? new Date(group.nextDate).toLocaleDateString('fr-FR')
                      : '-'
                  }
                </p>
              </div>
            ))}
            {recentGroups.length === 0 && (
              <p className="text-center text-gray-500">Aucun groupe récent.</p>
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Transactions Récentes</h2>
            <Link to="/transactions" className="text-green-600 hover:text-green-700 font-medium text-sm">
              Voir tout
            </Link>
          </div>
          <div className="space-y-4">
            {recentTransactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    transaction.type === 'contribution' ? 'bg-blue-100' : 'bg-green-100'
                  }`}>
                    {transaction.type === 'contribution' ? (
                      <ArrowUpRight className="w-4 h-4 text-blue-600" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4 text-green-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {transaction.type === 'contribution' ? 'Cotisation' : 'Gain reçu'}
                    </p>
                    <p className="text-sm text-gray-600">{transaction.group}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${
                    transaction.type === 'contribution' ? 'text-blue-600' : 'text-green-600'
                  }`}>
                    {transaction.type === 'contribution' ? '-' : '+'}{transaction.amount}
                  </p>
                  <div className="flex items-center space-x-1">
                    {transaction.status === 'completed' ? (
                      <CheckCircle className="w-3 h-3 text-green-500" />
                    ) : (
                      <Clock className="w-3 h-3 text-yellow-500" />
                    )}
                    <p className="text-xs text-gray-500">
                      {transaction.date ? new Date(transaction.date).toLocaleDateString('fr-FR') : '-'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            {recentTransactions.length === 0 && (
              <p className="text-center text-gray-500">Aucune transaction récente.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;