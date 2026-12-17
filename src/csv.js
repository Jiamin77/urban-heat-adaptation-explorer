import { methods } from './ui.js'

export function portfolioCsv(parks, settings, result) {
  return [
    ['Synthetic park','Intervention','Capital GBP','Maintenance GBP per year','Benefit points','Method','Resident percent','Capital limit GBP','Maintenance limit GBP'],
    ...result.choices.map((c,i)=>[parks[i].name,c.name,c.capital,c.maintenance,c.score,methods[settings.method],
      settings.method==='preference'?settings.resident:'',settings.capital,settings.maintenance]),
    ['Total','',result.capital,result.maintenance,result.score,'','','','']
  ].map(row=>row.map(value=>'"'+String(value).replaceAll('"','""')+'"').join(',')).join('\r\n')
}
