// Classroom identifiers and mapped campus buildings.
export const campusRoutePlaces = [
  ...['A','B','C','D','E','F','G','H','L','M','S'].map(code=>({code,name:`Building ${code}`})),
  {code:'SPORTS',name:'Sport Hall'},{code:'WATER',name:'Water Tank'},{code:'CAB',name:'Bank'},
  {code:'PARK_A',name:'Parking A'},{code:'PARK_D',name:'Parking D'},{code:'PARK_C',name:'Parking C'}
];
const roomCodes = new Set(campusRoutePlaces.filter(p=>p.code.length===1).map(p=>p.code));
export function getCampusRoomOptions(value){
  const options=[];
  for(const match of String(value||'').toUpperCase().matchAll(/\b([A-Z])\s*[-–]?\s*(\d{2,4}[A-Z]?)\b/g)){
    const code=match[1],room=code+match[2];
    if(roomCodes.has(code)&&!options.some(x=>x.room===room))options.push({code,room});
  }
  return options;
}
