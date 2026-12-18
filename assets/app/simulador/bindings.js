// Only documented interventions are offered for a manufacturer and scenario.
export function casesFor(offer, scenarios) {
 return offer.routes.map(route => {
  const scenario = scenarios.find(item => item.id === route.id);
  if (!scenario) throw Error('Recorrido desconocido: ' + route.id);
  return {...route, scenario};
 });
}
