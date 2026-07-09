//! this might change their place //

const allRoutes: Record<'FSP' | 'DSO' | 'TSO' | 'OPERATOR', any> = {
  //todo: change type
  OPERATOR: [
    //Here we define the user ROUTES//
    { text: 'Dashboard', path: '/dashboard', icon: 'mdi-chart-line' },

    { text: 'Companies', path: '/company', icon: 'mdi-account-multiple' },
    {
      text: 'Assets & Portfolios',
      path: '/assets',
      icon: 'mdi-meter-electric',
    },
    { text: 'Nodes', path: '/nodes', icon: 'mdi-meter-electric' },
    { text: 'MTUS', path: '/mtus', icon: 'mdi-fan-clock' },
    { text: 'Results', path: '/results', icon: 'mdi-chart-line' },
  ],
  DSO: [
    //Here we define the Admin ROUTES//
    { text: 'Dashboard', path: '/dashboard', icon: 'mdi-chart-line' },
    { text: 'Assets', path: '/assets', icon: 'mdi-meter-electric' },
    { text: 'Nodes', path: '/nodes', icon: 'mdi-meter-electric' },
    { text: 'MTUS', path: '/mtus', icon: 'mdi-fan-clock' },
    { text: 'Results', path: '/results', icon: 'mdi-chart-line' },
  ],
  TSO: [
    //Here we define the Admin ROUTES//
    { text: 'Dashboard', path: '/dashboard', icon: 'mdi-chart-line' },
    { text: 'Assets', path: '/assets', icon: 'mdi-meter-electric' },
    { text: 'Nodes', path: '/nodes', icon: 'mdi-meter-electric' },
    { text: 'MTUS', path: '/mtus', icon: 'mdi-fan-clock' },
    // { text: 'Results', path: '/results', icon: 'mdi-chart-line' },
  ],

  FSP: [
    //Here we define the Admin ROUTES//
    { text: 'Dashboard', path: '/dashboard', icon: 'mdi-chart-line' },
    {
      text: 'Assets & Portfolios',
      path: '/assets',
      icon: 'mdi-meter-electric',
    },
    { text: 'Nodes', path: '/nodes', icon: 'mdi-meter-electric' },
    { text: 'MTUS', path: '/mtus', icon: 'mdi-fan-clock' },
    { text: 'Results', path: '/results', icon: 'mdi-chart-line' },

    // { text: 'FSP 1.2', path: 'subcat2', icon: 'mdi-heart' },
  ],
};

export default function (role: 'FSP' | 'SO' | 'OPERATOR') {
  //todo: change type
  return allRoutes[role];
}
